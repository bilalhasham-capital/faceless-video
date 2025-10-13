import { NextResponse } from 'next/server';
import { createJob } from '@/lib/store';
import { runPipeline } from '@/lib/pipeline';
import type { RunConfig } from '@/lib/types';

export const dynamic = 'force-dynamic';

let lastRunAt = 0;

export async function POST(req: Request) {
	const now = Date.now();
	if (now - lastRunAt < 3000) {
		return NextResponse.json({ error: 'Rate limit: try again shortly' }, { status: 429 });
	}
	lastRunAt = now;

	const job = createJob();
    const body = await safeJson(req);
    const provider = (body?.provider as RunConfig['provider']) || 'openai';
    const cfg: RunConfig = {
		maxVideos: 3,
		veoModel: 'veo-3.0-fast-generate-001',
		resolution: '720p',
		aspectRatio: '9:16',
        provider,
	};

	// Fire and forget
	(async () => {
		await runPipeline(job, cfg);
	})();

	return NextResponse.json({ id: job.id }, { status: 200 });
}

async function safeJson(req: Request): Promise<any> {
  try {
    return await req.json();
  } catch {
    return {};
  }
}
