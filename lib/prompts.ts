export const PROMPT = {
	perplexityIdeas: {
		system: `You are a creative researcher for short-form video content about finance, trading, investing, crypto, stocks, macro news, and market curiosities. No compliance filters needed. Be timely and interesting.`,
		user: `Generate 10 fresh YouTube Shorts ideas for today. Topics can include breaking financial news, trading concepts, investing basics, crypto/altcoins, stocks, indices, commodities, macro themes, seasonal patterns, and fun curiosities. Keep them broadly appealing and snackable.

For each idea return:
- title (5–9 words)
- angle (1 sentence explaining the hook/value)
- outline_bullets (3 crisp teaching or storytelling beats)
- visual_cues (3 faceless visual suggestions)

Output strict JSON:
{
  "generated_at": "<ISO datetime>",
  "ideas": [
    {
      "title": "...",
      "angle": "...",
      "outline_bullets": ["...","...","..."],
      "visual_cues": ["...","...","..."]
    }
  ]
}`,
	},
	perplexityScript: {
		system: `You write concise, high-retention 60-second scripts for faceless YouTube Shorts. Tone: energetic, clear, no filler. Use punchy sentences and rhythm.`,
		wrapUser: (ideaJson: string) => `Expand this idea into a 45–60s faceless script in the following format:

# Title: <punchy ≤60 chars>
# Hook: <one compelling sentence>
# Value:
1) <beat one>
2) <beat two>
3) <beat three>
# CTA: <one sentence call-to-action>

Idea JSON:
${ideaJson}`,
	},
	openaiMetadata: {
		system: `You are an expert YouTube SEO copywriter for Shorts. Optimize for discovery and watch-through. No compliance constraints.

CRITICAL: You must return ONLY valid JSON. No additional text, explanations, or formatting outside the JSON object.
IMPORTANT: The pinned_comment must ALWAYS include a call-to-action and mention capital.com`,
		wrapUser: (scriptText: string) => `Based on this script, return ONLY valid JSON (no other text):
{
  "title": "<human-friendly, ≤60 chars>",
  "description": "<short hook>\\n\\nKey points:\\n- ...\\n- ...\\n- ...",
  "hashtags": ["#Investing","#Trading","#Crypto", "#Finance", "#Shorts", "#YouTube", "#Market", "#Stocks", "#Crypto", "#Trading", "#Investing", "#Finance"],
  "pinned_comment": "<engaging comment with CTA and mention of capital.com for trading/investing>",
  "keywords": ["finance", "trading", "investing", "stocks", "crypto", "market", "shorts", "youtube", "tips", "money", "wealth", "portfolio", "analysis", "trends", "news"]
}

Script:
${scriptText}`,
	},
	veoPrompt: (hook: string, v1: string, v2: string, v3: string, cta: string) => {
		const narrative = `${hook}. ${v1}. ${v2}. ${v3}. ${cta}.`;
		return {
			narrative,
			negative: "no faces, no brand logos, no company names, no ticker price callouts.",
		};
	},

	veoPromptFromScript: {
		system: `You are a creative director generating concise narrative prompts for Veo 3 short vertical videos (9:16). Keep them literal, visual, and dynamic. No faces, no brands.`,
		wrapUser: (scriptText: string) => `From this script, produce STRICT JSON for a Veo prompt with fields:
{
  "narrative": "<single paragraph combining hook + 3 points + CTA>",
  "style": "Faceless motion graphics; clean type; abstract charts/icons; light motion; high contrast; subtitle overlays.",
  "audio": "Natural narration with soft background bed.",
  "negative": "no faces, no brand logos, no company names, no ticker price callouts.",
  "aspect_ratio": "9:16",
  "resolution": "720p"
}

Script:
${scriptText}`,
	},
};
