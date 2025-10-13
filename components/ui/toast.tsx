"use client";
import * as React from 'react';

type ToastType = 'success' | 'error' | 'info';
type ToastItem = { id: string; message: string; type: ToastType };

const ToastContext = React.createContext<{ show: (message: string, type?: ToastType) => void } | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
	const [items, setItems] = React.useState<ToastItem[]>([]);
	const show = React.useCallback((message: string, type: ToastType = 'info') => {
		const id = Math.random().toString(36).slice(2);
		setItems((prev) => [...prev, { id, message, type }]);
		setTimeout(() => setItems((prev) => prev.filter((i) => i.id !== id)), 3500);
	}, []);
	return (
		<ToastContext.Provider value={{ show }}>
			{children}
			<Toaster items={items} />
		</ToastContext.Provider>
	);
}

export function useToast() {
	const ctx = React.useContext(ToastContext);
	if (!ctx) throw new Error('useToast must be used within ToastProvider');
	return ctx;
}

function Toaster({ items }: { items: ToastItem[] }) {
	return (
		<div className="pointer-events-none fixed inset-0 z-50 flex flex-col items-end gap-2 p-4">
			{items.map((t) => (
				<div key={t.id} className={`pointer-events-auto rounded border px-3 py-2 text-sm shadow backdrop-blur ${t.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : t.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-gray-50 border-gray-200 text-gray-800 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100'}`}>
					{t.message}
				</div>
			))}
		</div>
	);
}
