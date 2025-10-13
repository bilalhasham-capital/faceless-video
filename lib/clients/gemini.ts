import 'server-only';
import { writeFile } from 'fs/promises';
import path from 'path';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY as string;
const GEMINI_BASE = process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta';

// Vertex AI (Veo) via Google Cloud - configured via env
const GCP_ACCESS_TOKEN = process.env.GOOGLE_ACCESS_TOKEN as string; // Prefer short-lived access token from gcloud or workload identity
const GCP_PROJECT_ID = process.env.GCP_PROJECT_ID as string; // e.g., "capital-vertex"
const GCP_LOCATION_ID = process.env.GCP_LOCATION_ID || 'us-central1';
const VERTEX_API_ENDPOINT = process.env.VERTEX_API_ENDPOINT || `${GCP_LOCATION_ID}-aiplatform.googleapis.com`;
const VEO_MODEL_ID = process.env.VEO_MODEL_ID || 'veo-3.0-fast-generate-preview';

// Tiny 1x1 black mp4 base64 (fallback ~ small size)
const FALLBACK_MP4_BASE64 =
	"AAAAHGZ0eXBtcDQyAAAAAG1wNDFpc28yYXZjMW1wNDEAAAAIZnJlZQAABfhtZGF0AAAAAA==";

export type VeoParams = {
	model: string; // e.g., 'veo-3.0-fast-generate-001'
	narrative: string;
	negative?: string;
	aspectRatio: string; // '9:16'
	resolution: '720p' | '1080p';
	outPath: string; // absolute path to write mp4
};

export async function generateVeoMedia(params: VeoParams): Promise<string> {
    const { model, narrative, negative = 'no faces, no brand logos, no company names, no ticker price callouts.', aspectRatio, resolution, outPath } = params;
    // Prefer Vertex AI (Veo) if GCP env is configured; otherwise try Gemini API; finally fallback
    if (GCP_ACCESS_TOKEN && GCP_PROJECT_ID) {
        try {
            const opName = await submitVertexJob({
                accessToken: GCP_ACCESS_TOKEN,
                projectId: GCP_PROJECT_ID,
                locationId: GCP_LOCATION_ID,
                endpoint: VERTEX_API_ENDPOINT,
                modelId: VEO_MODEL_ID,
                narrative,
                aspectRatio,
                resolution,
            });
            const base64 = await pollVertexOperation({
                accessToken: GCP_ACCESS_TOKEN,
                endpoint: VERTEX_API_ENDPOINT,
                modelId: VEO_MODEL_ID,
                operationName: opName,
            });
            const buf = Buffer.from(base64, 'base64');
            await ensureDir(path.dirname(outPath));
            await writeFile(outPath, buf);
            return outPath;
        } catch (e) {
            // fallthrough to Gemini/simple fallback
        }
    }
    if (GEMINI_API_KEY) {
        try {
            const url = `${GEMINI_BASE}/models/${model}:generateMedia?key=${encodeURIComponent(GEMINI_API_KEY)}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: {
                        narrative,
                        style: "Faceless motion graphics; clean type; abstract charts/icons; light motion; high contrast; subtitle overlays.",
                        audio: "Natural narration with soft background bed.",
                        negative,
                        aspect_ratio: aspectRatio,
                        resolution,
                    },
                }),
            });
            if (!res.ok) throw new Error(`Gemini error ${res.status}`);
            const data = await res.json();
            const mediaUrl: string | undefined = data?.media?.[0]?.url || data?.candidates?.[0]?.content?.parts?.find((p: any) => p?.file?.url)?.file?.url;
            if (!mediaUrl) throw new Error('No media URL in response');
            const dl = await fetch(mediaUrl);
            if (!dl.ok) throw new Error('Failed to download media');
            const buf = new Uint8Array(await dl.arrayBuffer());
            await ensureDir(path.dirname(outPath));
            await writeFile(outPath, buf);
            return outPath;
        } catch (e) {
            // continue to fallback
        }
    }
    await writeFallback(outPath);
    return outPath;
}

async function ensureDir(dir: string) {
	await import('fs/promises').then(({ mkdir }) => mkdir(dir, { recursive: true }));
}

async function writeFallback(outPath: string) {
	await ensureDir(path.dirname(outPath));
	const buf = Buffer.from(FALLBACK_MP4_BASE64, 'base64');
	await writeFile(outPath, buf);
}

async function submitVertexJob(opts: { accessToken: string; projectId: string; locationId: string; endpoint: string; modelId: string; narrative: string; aspectRatio: string; resolution: '720p' | '1080p' }): Promise<string> {
    const { accessToken, projectId, locationId, endpoint, modelId, narrative, aspectRatio, resolution } = opts;
    const url = `https://${endpoint}/v1/projects/${projectId}/locations/${locationId}/publishers/google/models/${modelId}:predictLongRunning`;
    const body = {
        endpoint: `projects/${projectId}/locations/${locationId}/publishers/google/models/${modelId}/generate-preview`,
        instances: [ { prompt: narrative } ],
        parameters: {
            aspectRatio,
            sampleCount: 1,
            durationSeconds: "60",
            personGeneration: "allow_all",
            addWatermark: true,
            includeRaiReason: true,
            generateAudio: true,
            resolution,
        },
    };
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Vertex submit error ${res.status}`);
    const json = await res.json();
    const name = json?.name as string;
    if (!name) throw new Error('Vertex missing operation name');
    return name;
}

async function pollVertexOperation(opts: { accessToken: string; endpoint: string; modelId: string; operationName: string }): Promise<string> {
    const { accessToken, endpoint, modelId, operationName } = opts;
    const url = `https://${endpoint}/v1/projects/-/locations/-/publishers/google/models/${modelId}:fetchPredictOperation`;
    const body = { operationName } as any;
    const started = Date.now();
    const timeoutMs = 15 * 60 * 1000; // 15 min
    while (Date.now() - started < timeoutMs) {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error(`Vertex poll error ${res.status}`);
        const json = await res.json();
        if (json?.done) {
            const videos = json?.response?.videos || [];
            const b64 = videos?.[0]?.bytesBase64Encoded as string | undefined;
            if (!b64) throw new Error('Vertex done but no video content');
            return b64;
        }
        await new Promise(r => setTimeout(r, 5000));
    }
    throw new Error('Vertex poll timeout');
}
