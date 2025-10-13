import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Loader2, XCircle, ChevronDown } from 'lucide-react';
import type { StageStatus } from '@/lib/types';

export function StageCard({ label, status, detail, progress }: { label: string; status: StageStatus; detail?: string; progress?: number | null }) {
	const icon = (() => {
		switch (status) {
			case 'running':
				return <Loader2 className="h-5 w-5 animate-spin text-amber-600" />;
			case 'done':
				return <CheckCircle2 className="h-5 w-5 text-green-600" />;
			case 'error':
				return <XCircle className="h-5 w-5 text-red-600" />;
			default:
				return <ChevronDown className="h-5 w-5 text-gray-400" />;
		}
	})();
	const badge = (() => {
		switch (status) {
			case 'running':
				return <Badge variant="warning">Running</Badge>;
			case 'done':
				return <Badge variant="success">Done</Badge>;
			case 'error':
				return <Badge variant="destructive">Error</Badge>;
			default:
				return <Badge variant="muted">Pending</Badge>;
		}
	})();
	return (
		<Card className="p-4" aria-live="polite">
			<CardContent className="p-0 space-y-3">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						{icon}
						<div className="text-base font-medium">{label}</div>
					</div>
					{badge}
				</div>
				{status === 'running' && typeof progress === 'number' ? <Progress value={progress} /> : null}
				{detail ? <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">{detail}</div> : null}
			</CardContent>
		</Card>
	);
}
