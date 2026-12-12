"use client";

import { cn } from "../../lib/utils";
import { Button } from "./button";

interface ErrorStateProps {
	title: string;
	description?: string;
	onRetry?: () => void;
	retryLabel?: string;
	className?: string;
}

export function ErrorState({
	title,
	description,
	onRetry,
	retryLabel = "Try again",
	className,
}: ErrorStateProps) {
	return (
		<div
			role="alert"
			className={cn(
				"rounded-lg border border-danger-light bg-danger-light p-6 text-center",
				className,
			)}
		>
			<h3 className="mb-2 text-sm font-semibold text-danger-text">
				{title}
			</h3>
			{description && (
				<p className="mb-4 text-xs text-danger-text/80">
					{description}
				</p>
			)}
			{onRetry && (
				<Button variant="danger" size="sm" onClick={onRetry}>
					{retryLabel}
				</Button>
			)}
		</div>
	);
}