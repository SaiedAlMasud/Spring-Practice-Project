"use client";

import { cn } from "../../lib/utils";

interface StatCardProps {
	title: string;
	value: number | string;
	description?: string;
	className?: string;
}

export function StatCard({
	title,
	value,
	description,
	className,
}: StatCardProps) {
	return (
		<div
			className={cn(
				"rounded-card border border-border bg-surface p-5 shadow-sm",
				className,
			)}
		>
			<p className="text-xs text-text-muted">{title}</p>
			<p className="mt-1 text-2xl font-semibold text-text-primary">
				{value}
			</p>
			{description && (
				<p className="mt-1 text-xs text-text-muted">{description}</p>
			)}
		</div>
	);
}