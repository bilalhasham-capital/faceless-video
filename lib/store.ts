import { nanoid } from "nanoid";
import type { Job, Stage, StageName } from "@/lib/types";

const jobs = new Map<string, Job>();

export function createJob(): Job {
	const id = nanoid();
	const baseStage = (name: StageName): Stage => ({ name, status: "pending" });
	const job: Job = {
		id,
		createdAt: Date.now(),
		stages: {
			research: baseStage("research"),
			ideas: baseStage("ideas"),
			metadata: baseStage("metadata"),
			videos: baseStage("videos"),
			done: baseStage("done"),
			error: baseStage("error"),
		},
		payload: {},
		errors: [],
	};
	jobs.set(id, job);
	return job;
}

export function getJob(id: string): Job | undefined {
	return jobs.get(id);
}

export function setStage(id: string, name: StageName, status: Stage["status"], detail?: string) {
	const job = jobs.get(id);
	if (!job) return;
	job.stages[name] = { name, status, detail };
	jobs.set(id, job);
}

export function pushError(id: string, error: string) {
	const job = jobs.get(id);
	if (!job) return;
	job.errors.push(error);
	jobs.set(id, job);
}

export function setPayload<T extends keyof Job["payload"]>(id: string, key: T, value: NonNullable<Job["payload"][T]>) {
	const job = jobs.get(id);
	if (!job) return;
	(job.payload[key] as any) = value;
	jobs.set(id, job);
}

export function appendVideo(id: string, file: { file: string; title: string }) {
	const job = jobs.get(id);
	if (!job) return;
	if (!job.payload.videos) job.payload.videos = [];
	job.payload.videos.push(file);
	jobs.set(id, job);
}

export function listJobs() {
	return Array.from(jobs.values());
}


