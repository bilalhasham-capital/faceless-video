/*
  Usage:
    npm run test:openai
*/

(async () => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error('OPENAI_API_KEY is missing. Add it to .env.local');
    process.exit(1);
  }
  try {
    const res = await fetch((process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1') + '/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a helpful assistant.' },
          { role: 'user', content: 'Reply with the text: OK' },
        ],
        temperature: 0,
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error(`OpenAI responded ${res.status}: ${text}`);
      process.exit(1);
    }
    const json = await res.json();
    const content = json?.choices?.[0]?.message?.content;
    console.log('Success. Model replied:', content);
    process.exit(0);
  } catch (e) {
    console.error('Request failed:', e?.message || e);
    process.exit(1);
  }
})();
