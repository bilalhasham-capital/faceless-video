"use client";
import * as React from "react";

export function Accordion({ children, className }: { children: React.ReactNode; className?: string }) {
	return <div className={["divide-y divide-gray-200 rounded border", className].filter(Boolean).join(" ")}>{children}</div>;
}

export function AccordionItem({ children }: { children: React.ReactNode }) {
	return <div>{children}</div>;
}

export function AccordionTrigger({ open, onToggle, children }: { open: boolean; onToggle: () => void; children: React.ReactNode }) {
	return (
		<button
			className="flex w-full items-center justify-between bg-gray-50 px-4 py-3 text-left text-sm font-medium hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
			aria-expanded={open}
			onClick={onToggle}
		>
			<span>{children}</span>
			<span className="ml-2 text-gray-500">{open ? "−" : "+"}</span>
		</button>
	);
}

export function AccordionContent({ open, children }: { open: boolean; children: React.ReactNode }) {
	return open ? <div className="p-4">{children}</div> : null;
}


