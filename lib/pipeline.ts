import 'server-only';
import { perplexity } from '@/lib/clients/perplexity';
import { chatGptMini } from '@/lib/clients/openai';
import { generateVeoMedia } from '@/lib/clients/gemini';
import { PROMPT } from '@/lib/prompts';
import { appendVideo, pushError, setPayload, setStage } from '@/lib/store';
import type { Idea, Job, RunConfig, ScriptMeta } from '@/lib/types';
import path from 'path';

export async function runPipeline(job: Job, cfg: RunConfig) {
	try {
		setStage(job.id, 'research', 'running', 'Generating 10 ideas');
        const ideasJson = await chatWithProvider({
			perplexityModel: 'sonar-deep-research',
			system: PROMPT.perplexityIdeas.system,
			user: PROMPT.perplexityIdeas.user,
            provider: cfg.provider || 'perplexity',
		});
		const parsed = JSON.parse(ideasJson) as { generated_at: string; ideas: Idea[] };
		if (!Array.isArray(parsed.ideas) || parsed.ideas.length !== 10) throw new Error('Expected exactly 10 ideas');
		setPayload(job.id, 'research', parsed);
		setStage(job.id, 'research', 'done', '10 ideas ready');
	} catch (e: any) {
		pushError(job.id, `Research: ${e?.message || e}`);
		setStage(job.id, 'research', 'error');
		setStage(job.id, 'error', 'error', 'Pipeline halted at research');
		return;
	}

	let scripts: ScriptMeta[] = [];
	try {
		setStage(job.id, 'ideas', 'running', 'Expanding scripts');
		const ideas = (await getPayloadIdeas(job.id)) as Idea[];
        scripts = await Promise.all(ideas.map(async (idea, idx) => {
            const content = await chatWithProvider({
				perplexityModel: 'sonar-pro',
				system: PROMPT.perplexityScript.system,
				user: PROMPT.perplexityScript.wrapUser(JSON.stringify(idea)),
                provider: cfg.provider || 'perplexity',
			});
			return { script: content, metadata: { title: '', description: '', hashtags: [], pinned_comment: '', keywords: [] } } as ScriptMeta;
		}));
		setPayload(job.id, 'scripts_meta', scripts);
		setStage(job.id, 'ideas', 'done', `Scripts ${scripts.length}/10`);
	} catch (e: any) {
		pushError(job.id, `Ideas: ${e?.message || e}`);
		setStage(job.id, 'ideas', 'error');
		setStage(job.id, 'error', 'error', 'Pipeline halted at ideas');
		return;
	}

    try {
		setStage(job.id, 'metadata', 'running', 'Generating metadata');
		const metas = await Promise.all(scripts.map(async (s, index) => {
			let res = '';
			try {
				res = await chatGptMini(PROMPT.openaiMetadata.system, PROMPT.openaiMetadata.wrapUser(s.script));
				// Clean the response to ensure it's valid JSON
				const cleanedRes = res.trim().replace(/^```json\s*/, '').replace(/\s*```$/, '');
				const json = JSON.parse(cleanedRes);
				return { ...s, metadata: json } as ScriptMeta;
			} catch (error) {
				console.error(`Metadata generation failed for script ${index + 1}:`, error);
				console.error('Raw response:', res);
				// Return script with default metadata instead of failing completely
				return {
					...s,
					metadata: {
						title: `Script ${index + 1}`,
						description: `Generated script content for script ${index + 1}`,
						hashtags: ['#Finance', '#Trading', '#Shorts', '#YouTube', '#Market', '#Investing'],
						pinned_comment: 'Ready to start trading? Check out capital.com for the best trading platform! 🚀 What are your thoughts on this?',
						keywords: ['finance', 'trading', 'investing', 'stocks', 'crypto', 'market', 'shorts', 'youtube', 'tips', 'money']
					}
				} as ScriptMeta;
			}
		}));
		setPayload(job.id, 'scripts_meta', metas);
        setStage(job.id, 'metadata', 'done', 'Metadata for 10 scripts');
	} catch (e: any) {
		pushError(job.id, `Metadata: ${e?.message || e}`);
		setStage(job.id, 'metadata', 'error');
		setStage(job.id, 'error', 'error', 'Pipeline halted at metadata');
		return;
	}

    // Generate Veo prompts using OpenAI for first N (maxVideos) scripts
    try {
        const list = (await getPayloadScripts(job.id)) as ScriptMeta[];
        const toMake = Math.min(cfg.maxVideos, 5);
        const prompts = await Promise.all(list.slice(0, toMake).map(async (s, i) => {
            const res = await chatGptMini(PROMPT.veoPromptFromScript.system, PROMPT.veoPromptFromScript.wrapUser(s.script));
            try {
                const json = JSON.parse(res.trim().replace(/^```json\s*/, '').replace(/\s*```$/, ''));
                return {
                    index: i,
                    narrative: json.narrative || '',
                    negative: json.negative || 'no faces, no brand logos, no company names, no ticker price callouts.',
                    style: json.style || 'Faceless motion graphics; clean type; abstract charts/icons; light motion; high contrast; subtitle overlays.',
                    audio: json.audio || 'Natural narration with soft background bed.',
                };
            } catch {
                const parts = extractParts(s.script);
                const base = PROMPT.veoPrompt(parts.hook, parts.values[0], parts.values[1], parts.values[2], parts.cta);
                return {
                    index: i,
                    narrative: base.narrative,
                    negative: base.negative,
                    style: 'Faceless motion graphics; clean type; abstract charts/icons; light motion; high contrast; subtitle overlays.',
                    audio: 'Natural narration with soft background bed.',
                };
            }
        }));
        setPayload(job.id, 'veo_prompts', prompts);
    } catch (e: any) {
        pushError(job.id, `Veo prompts: ${e?.message || e}`);
    }

	try {
		setStage(job.id, 'videos', 'running', `Generating videos 0/${cfg.maxVideos}`);
		const toMake = Math.min(cfg.maxVideos, 5);
		const list = (await getPayloadScripts(job.id)) as ScriptMeta[];
		for (let i = 0; i < toMake; i++) {
            const script = list[i];
            const prompt = (await getPayloadVeoPrompt(job.id, i)) || (() => {
                const parts = extractParts(script.script);
                const base = PROMPT.veoPrompt(parts.hook, parts.values[0], parts.values[1], parts.values[2], parts.cta);
                return { narrative: base.narrative, negative: base.negative };
            })();
			const outPath = path.join(process.cwd(), 'outputs', `${job.id}-${i + 1}.mp4`);
			const saved = await generateVeoMedia({
				model: cfg.veoModel,
                narrative: prompt.narrative,
                negative: prompt.negative,
				aspectRatio: cfg.aspectRatio,
				resolution: cfg.resolution,
				outPath,
			});
			appendVideo(job.id, { file: saved, title: script.metadata?.title || `Video ${i + 1}` });
			setStage(job.id, 'videos', 'running', `Generating videos ${i + 1}/${toMake}`);
		}
		setStage(job.id, 'videos', 'done', `Videos ${toMake}/${toMake}`);
		setStage(job.id, 'done', 'done', 'Pipeline complete');
	} catch (e: any) {
		pushError(job.id, `Videos: ${e?.message || e}`);
		setStage(job.id, 'videos', 'error');
		setStage(job.id, 'error', 'error', 'Pipeline halted at videos');
	}
}

async function getPayloadIdeas(jobId: string): Promise<Idea[]> {
	const mod = await import('@/lib/store');
	const { getJob } = mod as any;
	const job = getJob(jobId) as Job;
	return job?.payload?.research?.ideas || [];
}

async function getPayloadScripts(jobId: string): Promise<ScriptMeta[]> {
	const mod = await import('@/lib/store');
	const { getJob } = mod as any;
	const job = getJob(jobId) as Job;
	return job?.payload?.scripts_meta || [];
}

async function getPayloadVeoPrompt(jobId: string, i: number): Promise<{ narrative: string; negative: string } | null> {
    const mod = await import('@/lib/store');
    const { getJob } = mod as any;
    const job = getJob(jobId) as Job;
    const p = job?.payload?.veo_prompts?.find?.((v: any) => v.index === i);
    if (!p) return null;
    return { narrative: p.narrative, negative: p.negative };
}

function extractParts(script: string): { hook: string; values: [string, string, string]; cta: string } {
	const hook = matchLine(script, /^#\s*Hook:\s*(.*)$/im) || 'Quick tip';
	const v1 = matchLine(script, /^1\)\s*(.*)$/m) || 'First point';
	const v2 = matchLine(script, /^2\)\s*(.*)$/m) || 'Second point';
	const v3 = matchLine(script, /^3\)\s*(.*)$/m) || 'Third point';
	const cta = matchLine(script, /^#\s*CTA:\s*(.*)$/im) || 'Follow for more insights';
	return { hook, values: [v1, v2, v3], cta } as const;
}

function matchLine(text: string, re: RegExp): string | null {
	const m = text.match(re);
	return m ? m[1].trim() : null;
}

async function chatWithProvider(params: { perplexityModel: string; system: string; user: string; provider: 'openai' | 'perplexity' }): Promise<string> {
  if (params.provider === 'openai') {
    return await chatGptMini(params.system, params.user);
  }
  if (params.provider === 'perplexity') {
    return await perplexity.chat(params.perplexityModel, params.system, params.user);
  }
  throw new Error('Unsupported provider');
}
