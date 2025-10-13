import * as React from 'react';

export function Alert({ children, variant = 'default', className }: { children: React.ReactNode; variant?: 'default' | 'warning' | 'destructive' | 'success'; className?: string }) {
	const variants: Record<string, string> = {
		default: 'bg-gray-50 border-gray-200 text-gray-800',
		warning: 'bg-yellow-50 border-yellow-200 text-yellow-900',
		destructive: 'bg-red-50 border-red-200 text-red-900',
		success: 'bg-green-50 border-green-200 text-green-900',
	};
	return <div role="alert" className={["rounded border px-3 py-2 text-sm", variants[variant], className].filter(Boolean).join(' ')}>{children}</div>;
}


