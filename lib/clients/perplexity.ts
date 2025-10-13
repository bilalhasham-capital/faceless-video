import 'server-only';

const PPLX_API = process.env.PERPLEXITY_API_KEY as string;
const PPLX_BASE = process.env.PERPLEXITY_BASE_URL || 'https://api.perplexity.ai';

async function chat(model: string, system: string, user: string) {
	if (!PPLX_API) throw new Error('Missing PERPLEXITY_API_KEY');
	const res = await fetch(`${PPLX_BASE}/chat/completions`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Authorization': `Bearer ${PPLX_API}`,
		},
		body: JSON.stringify({
			model,
			messages: [
				{ role: 'system', content: system },
				{ role: 'user', content: user },
			],
			temperature: 0.7,
		})
	});
	if (!res.ok) throw new Error(`Perplexity error ${res.status}`);
	const data = await res.json();
	const content = data?.choices?.[0]?.message?.content as string;
	if (!content) throw new Error('Perplexity returned empty content');
	return content;
}

export const perplexity = { chat };


