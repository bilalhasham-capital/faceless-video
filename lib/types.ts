export type StageStatus = "pending" | "running" | "done" | "error";
export type StageName = "research" | "ideas" | "metadata" | "videos" | "done" | "error";
export type Stage = { name: StageName; status: StageStatus; detail?: string };

export type Idea = {
	title: string;
	angle: string;
	outline_bullets: string[]; // 3
	visual_cues: string[]; // 3
};

export type ScriptMeta = {
	script: string; // formatted script text
	metadata: {
		title: string;
		description: string;
		hashtags: string[];
		pinned_comment: string;
		keywords: string[];
	};
};

export type VideoFile = { file: string; title: string };

export type Job = {
	id: string;
	createdAt: number;
	stages: Record<Stage["name"], Stage>;
	payload: {
		research?: { generated_at: string; ideas: Idea[] };
		scripts_meta?: ScriptMeta[];
        videos?: VideoFile[];
        veo_prompts?: Array<{
            index: number; // script index
            narrative: string;
            negative: string;
            style: string;
            audio: string;
        }>;
	};
	errors: string[];
};

export type RunConfig = {
	maxVideos: number; // default 3, cap 5
	veoModel: string; // e.g., "veo-3.0-fast-generate-001"
	resolution: "720p" | "1080p";
	aspectRatio: "9:16";
    provider?: "openai" | "perplexity";
};
