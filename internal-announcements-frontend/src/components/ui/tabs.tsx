"use client";

import * as React from "react";
import { cn } from "../../lib/utils";

interface TabsProps {
	className?: string;
	children: React.ReactNode;
}

const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(({ className, children }, ref) => {
	return (
		<div
			ref={ref}
			className={cn("inline-flex h-10 items-center justify-center rounded-md border border-border bg-surface p-1 text-text-muted font-medium", className)}
		>
			{children}
		</div>
	);
});
Tabs.displayName = "Tabs";

type TabsListProps = React.HTMLAttributes<HTMLDivElement>;

const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(({ className, ...props }, ref) => {
	return (
		<div
			ref={ref}
			className={cn("inline-flex h-9 items-center justify-center", className)}
			{...props}
		/>
	);
});
TabsList.displayName = "TabsList";

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	active?: boolean;
}
const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
	({ className, active, ...props }, ref) => {
		return (
			<button
				ref={ref}
				className={cn(
					"rounded-sm px-3 py-1.5 text-sm font-medium transition-colors",
					active
						? "bg-primary text-text-inverse shadow-sm"
						: "text-text-secondary hover:text-text-primary hover:bg-surface/50",
					className,
				)}
				{...props}
			/>
		);
	},
);
TabsTrigger.displayName = "TabsTrigger";

type TabsContentProps = React.HTMLAttributes<HTMLDivElement>;

const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
	({ className, ...props }, ref) => {
		return (
			<div
				ref={ref}
				className={cn("mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light rounded-default border border-border bg-surface p-5 text-text-primary text-sm outline-none", className)}
				{...props}
			/>
		);
	},
);
TabsContent.displayName = "TabsContent";

export { Tabs, TabsList, TabsTrigger, TabsContent };