"use client";
import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { StageCard } from '@/components/stage-card';
import { JsonPanel } from '@/components/json-panel';
import { VideosPanel } from '@/components/videos-panel';
import { RunButton } from '@/components/run-button';
import { Button } from '@/components/ui/button';
import { ResearchDisplay } from '@/components/research-display';
import { ScriptsDisplay } from '@/components/scripts-display';
import { ViewToggle } from '@/components/view-toggle';
import type { Job } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/toast';

export default function Page() {
	const [jobId, setJobId] = React.useState<string | null>(null);
	const [job, setJob] = React.useState<Job | null>(null);
    const { show } = useToast();
    const [isResearchJsonView, setIsResearchJsonView] = React.useState(false);
    const [isScriptsJsonView, setIsScriptsJsonView] = React.useState(false);
    const [isVeoJsonView, setIsVeoJsonView] = React.useState(false);

	React.useEffect(() => {
		if (!jobId) return;
		let mounted = true;
		const iv = setInterval(async () => {
			const res = await fetch(`/api/status?id=${jobId}`);
			if (!res.ok) return;
			const data = (await res.json()) as Job;
			if (!mounted) return;
			setJob(data);
			const done = data.stages.done.status === 'done' || data.stages.error.status === 'error';
			if (done) {
				clearInterval(iv);
				if (data.stages.done.status === 'done') show('Done — videos ready.', 'success');
				if (data.stages.error.status === 'error') show('Pipeline failed — check details.', 'error');
			}
		}, 1500);
		return () => {
			mounted = false;
			clearInterval(iv);
		};
	}, [jobId]);



	const progress = React.useMemo(() => {
		if (!job) return 0;
		const order = ['research', 'ideas', 'metadata', 'videos', 'done'] as const;
		const completed = order.filter((n) => job.stages[n].status === 'done').length;
		return Math.round((completed / order.length) * 100);
	}, [job]);

	return (
		<div className="mx-auto max-w-6xl px-4 md:px-6 py-6 space-y-6">
    <header className="fixed inset-x-0 top-0 z-20 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-black/60">
        <div className="mx-auto flex h-14 md:h-16 max-w-6xl items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-3">
                <img 
                    src="/Icon_capital_black.png" 
                    alt="Logo" 
                    className="h-8 w-8 object-contain"
                />
                <h1 className="text-2xl font-semibold">Creator Studio — On Demand</h1>
            </div>
            <div className="flex items-center gap-2">
                <RunButton onStarted={(id)=>{ setJob(null); setJobId(id); }} />
                <Button variant="outline" onClick={() => { setJob(null); setJobId(null); }}>Clear</Button>
            </div>
        </div>
    </header>
    <div className="h-14 md:h-16" />

			<Card>
				<CardHeader>
					<CardTitle className="text-lg font-medium">Pipeline Progress</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
                <Progress value={progress} />
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <StageCard label="Research" status={job?.stages.research.status || 'pending'} detail={job?.stages.research.detail} />
						<StageCard label="Ideas" status={job?.stages.ideas.status || 'pending'} detail={job?.stages.ideas.detail} progress={job?.payload?.scripts_meta ? Math.round(((job?.payload?.scripts_meta?.length || 0) / 10) * 100) : null} />
                    <StageCard label="Metadata" status={job?.stages.metadata.status || 'pending'} detail={job?.stages.metadata.detail} />
						<StageCard label="Videos" status={job?.stages.videos.status || 'pending'} detail={job?.stages.videos.detail} progress={job?.payload?.videos ? Math.round(((job?.payload?.videos?.length || 0) / 3) * 100) : null} />
                </div>
            </CardContent>
			</Card>

        {/* Research Section */}
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-medium">Research Results</CardTitle>
                <ViewToggle 
                    isJsonView={isResearchJsonView} 
                    onToggle={setIsResearchJsonView}
                />
            </CardHeader>
            <CardContent>
                {isResearchJsonView ? (
                    <JsonPanel 
                        title="" 
                        json={job?.payload?.research || null} 
                        collapsedByDefault={false}
                        panelKey="research" 
                        jobId={job?.id || ''} 
                    />
                ) : (
                    <ResearchDisplay data={job?.payload?.research || null} />
                )}
            </CardContent>
        </Card>

        {/* Scripts Section */}
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-medium">Scripts & Metadata</CardTitle>
                <ViewToggle 
                    isJsonView={isScriptsJsonView} 
                    onToggle={setIsScriptsJsonView}
                />
            </CardHeader>
            <CardContent>
                {isScriptsJsonView ? (
                    <JsonPanel 
                        title="" 
                        json={job?.payload?.scripts_meta || null} 
                        collapsedByDefault={false}
                        panelKey="scripts" 
                        jobId={job?.id || ''} 
                    />
                ) : (
                    <ScriptsDisplay data={job?.payload?.scripts_meta || null} />
                )}
            </CardContent>
        </Card>

        {/* Videos Section */}
        <VideosPanel jobId={job?.id || ''} items={job?.payload?.videos} />

        {/* Veo Prompts Section */}
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-medium">Veo Prompts</CardTitle>
                <ViewToggle isJsonView={isVeoJsonView} onToggle={setIsVeoJsonView} />
            </CardHeader>
            <CardContent>
                {isVeoJsonView ? (
                    <JsonPanel title="" json={job?.payload?.veo_prompts || null} collapsedByDefault={false} panelKey="veo-prompts" jobId={job?.id || ''} />
                ) : (
                    <div className="space-y-3">
                        {(job?.payload?.veo_prompts || []).map((p, i) => (
                            <div key={i} className="rounded border p-3">
                                <div className="text-sm font-medium">Prompt #{p.index + 1}</div>
                                <div className="mt-2 text-sm text-gray-700"><span className="font-medium">Narrative:</span> {p.narrative}</div>
                                <div className="mt-1 text-sm text-gray-700"><span className="font-medium">Negative:</span> {p.negative}</div>
                            </div>
                        ))}
                        {!job?.payload?.veo_prompts?.length ? <div className="text-sm text-gray-500">No Veo prompts yet.</div> : null}
                    </div>
                )}
            </CardContent>
        </Card>

        {job?.errors?.length ? (
            <>
                <Separator />
                <Alert variant="destructive">Pipeline failed — check details.</Alert>
                <Card>
                    <CardContent className="p-4">
                        <pre className="whitespace-pre-wrap text-xs text-red-700">{JSON.stringify(job.errors, null, 2)}</pre>
                    </CardContent>
                </Card>
            </>
        ) : null}
		</div>
	);
}
