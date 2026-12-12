"use client";

import * as React from "react";
import { cn } from "../../lib/utils";

interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
	value: number;
	className?: string;
}

export function ProgressBar({ className, value, ...props }: ProgressBarProps) {
	return (
		<div
			role="progressbar"
			aria-valuenow={value}
			aria-valuemin={0}
			aria-valuemax={100}
			className={cn(
				"h-3 w-full overflow-hidden rounded-full bg-border",
				className,
			)}
			{...props}
		>
			<div
				className="h-full bg-primary transition-all duration-300"
				style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
			/>
		</div>
	);
}