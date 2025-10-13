import * as React from 'react';

export function Progress({ value = 0, className }: { value?: number; className?: string }) {
	const pct = Math.max(0, Math.min(100, value));
	return (
		<div className={["h-2 w-full overflow-hidden rounded bg-gray-200", className].filter(Boolean).join(" ")}> 
			<div className="h-full bg-black" style={{ width: `${pct}%` }} />
		</div>
	);
}


