"use client";
import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FileJson, Download } from 'lucide-react';

function pretty(obj: unknown, limit = 100_000) {
	try {
		const str = JSON.stringify(obj, null, 2) || '';
		if (str.length > limit) return { preview: str.slice(0, limit) + '\n... truncated ...', raw: str, truncated: true };
		return { preview: str, raw: str, truncated: false };
	} catch {
		return { preview: '—', raw: '', truncated: false };
	}
}

export function JsonPanel({ title, json, collapsedByDefault = true, jobId, panelKey }: { title: string; json: unknown | null; collapsedByDefault?: boolean; jobId?: string; panelKey?: string }) {
	const [open, setOpen] = React.useState(!collapsedByDefault);
	const data = json as any;
	const count = Array.isArray(data) ? data.length : Array.isArray(data?.ideas) ? data.ideas.length : Array.isArray(data?.scripts_meta) ? data.scripts_meta.length : undefined;
	const { preview, raw, truncated } = pretty(json);

	function copy() {
		navigator.clipboard.writeText(raw);
	}
	function download() {
		const blob = new Blob([raw], { type: 'application/json' });
		const a = document.createElement('a');
		a.href = URL.createObjectURL(blob);
		a.download = `${(panelKey || title).toLowerCase().replace(/\s+/g, '-')}${jobId ? `-${jobId}` : ''}.json`;
		a.click();
		URL.revokeObjectURL(a.href);
	}

	// If no title, render without card wrapper (for embedded use)
	if (!title) {
		return (
			<div className="space-y-3">
				<div className="flex items-center gap-2">
					<Button size="sm" variant="outline" onClick={copy}>Copy</Button>
					<Button size="sm" variant="outline" onClick={download}><Download className="mr-1 h-4 w-4" />Download</Button>
				</div>
				{json == null ? (
					<Skeleton className="h-24 w-full" />
				) : raw.length === 0 ? (
					<Alert>Nothing to show.</Alert>
				) : (
					<ScrollArea className="max-h-80 rounded-md border bg-gray-50/50 p-3 dark:bg-neutral-900/40">
						<pre className="whitespace-pre-wrap break-words text-xs font-mono leading-relaxed">{preview}</pre>
						{truncated ? <div className="mt-2 text-xs text-gray-500">Preview truncated.</div> : null}
					</ScrollArea>
				)}
			</div>
		);
	}

	return (
		<Card>
			<Accordion>
				<AccordionItem>
					<AccordionTrigger open={open} onToggle={() => setOpen((v) => !v)}>
						<span className="flex items-center gap-2"><FileJson className="h-4 w-4" /> {title} {typeof count === 'number' ? <span className="text-xs text-gray-500">({count})</span> : null}</span>
					</AccordionTrigger>
					<AccordionContent open={open}>
                    <CardContent className="space-y-3">
                        <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline" onClick={copy}>Copy</Button>
                            <Button size="sm" variant="outline" onClick={download}><Download className="mr-1 h-4 w-4" />Download</Button>
                        </div>
                        {json == null ? (
                            <Skeleton className="h-24 w-full" />
                        ) : raw.length === 0 ? (
                            <Alert>Nothing to show.</Alert>
                        ) : (
                            <ScrollArea className="max-h-80 rounded-md border bg-gray-50/50 p-3 dark:bg-neutral-900/40">
                                <pre className="whitespace-pre-wrap break-words text-xs font-mono leading-relaxed">{preview}</pre>
                                {truncated ? <div className="mt-2 text-xs text-gray-500">Preview truncated.</div> : null}
                            </ScrollArea>
                        )}
                    </CardContent>
					</AccordionContent>
				</AccordionItem>
			</Accordion>
		</Card>
	);
}
