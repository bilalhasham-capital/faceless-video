import 'server-only';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';

export async function chatGptMini(system: string, user: string) {
	if (!OPENAI_API_KEY) throw new Error('Missing OPENAI_API_KEY');
	const res = await fetch(`${OPENAI_BASE}/chat/completions`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Authorization': `Bearer ${OPENAI_API_KEY}`,
		},
		body: JSON.stringify({
			model: 'gpt-4o-mini',
			messages: [
				{ role: 'system', content: system },
				{ role: 'user', content: user },
			],
			temperature: 0.7,
		})
	});
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`OpenAI ${res.status}: ${text}`);
    }
	const data = await res.json();
	const content = data?.choices?.[0]?.message?.content as string;
	if (!content) throw new Error('OpenAI returned empty content');
	return content;
}
