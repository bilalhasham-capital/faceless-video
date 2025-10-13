"use client";
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { Play, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

export function RunButton({ onStarted }: { onStarted: (jobId: string) => void }) {
	const [loading, setLoading] = React.useState(false);
	const [provider, setProvider] = React.useState<'openai' | 'perplexity'>('perplexity');
	const { show } = useToast();
	const start = async () => {
		try {
			setLoading(true);
			const res = await fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ provider }) });
			if (!res.ok) throw new Error(await res.text());
			const data = await res.json();
			onStarted(data.id || data.job_id || data.jobId);
			show('Pipeline started', 'success');
		} catch (e) {
			show('Failed to start pipeline', 'error');
		} finally {
			setLoading(false);
		}
	};
	return (
    <div className="flex items-center gap-2">
      <select value={provider} onChange={(e)=> setProvider(e.target.value as any)} className="h-10 rounded border border-gray-300 bg-white px-2 text-sm">
        <option value="perplexity">Perplexity</option>
        <option value="openai">OpenAI</option>
      </select>
      <Tooltip content="Run the full pipeline.">
			<Button onClick={start} disabled={loading} size="lg">
				{loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />} Run
			</Button>
		</Tooltip>
    </div>
	);
}
