"use client";

import * as React from "react";
import { cn } from "../../lib/utils";

interface EmptyStateProps {
	className?: string;
	title?: string;
	description?: string;
	action?: React.ReactNode;
	icon?: React.ReactNode;
}

export function EmptyState({
	className,
	title,
	description,
	action,
	icon,
}: EmptyStateProps) {
	return (
		<div
			className={cn(
				"flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface/50 p-8 text-center",
				className,
			)}
		>
			{icon && (
				<div className="mb-4 text-2xl" aria-hidden="true">
					{icon}
				</div>
			)}
			{title && (
				<h3 className="mb-2 text-sm font-semibold text-text-primary">
					{title}
				</h3>
			)}
			{description && (
				<p className="mb-6 text-xs text-text-muted">
					{description}
				</p>
			)}
			{action && <div className="mt-4">{action}</div>}
		</div>
	);
}