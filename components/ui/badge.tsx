import * as React from 'react';

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
	variant?: 'default' | 'success' | 'warning' | 'destructive' | 'muted';
};

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
	const base = 'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium border';
	const variants: Record<string, string> = {
		default: 'bg-gray-100 border-gray-200 text-gray-900',
		success: 'bg-green-100 border-green-200 text-green-800',
		warning: 'bg-yellow-100 border-yellow-200 text-yellow-800',
		destructive: 'bg-red-100 border-red-200 text-red-800',
		muted: 'bg-gray-50 border-gray-200 text-gray-600',
	};
	return <span className={[base, variants[variant], className].filter(Boolean).join(' ')} {...props} />;
}


