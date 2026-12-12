import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../../lib/utils";
import { Spinner } from "./spinner";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: "primary" | "secondary" | "ghost" | "danger";
	size?: "sm" | "md" | "lg";
	asChild?: boolean;
	loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	({ className, variant = "primary", size = "md", asChild = false, loading, disabled, ...props }, ref) => {
		const Comp = asChild ? Slot : "button";

		const variants = {
			primary: "bg-primary text-text-inverse hover:bg-primary-hover active:bg-primary-active shadow-sm",
			secondary:
				"bg-surface border border-border text-text-primary hover:bg-surface/80 shadow-sm",
			ghost:
				"bg-transparent text-text-secondary hover:bg-surface/50",
			danger: "bg-danger text-text-inverse hover:bg-danger/90 shadow-sm",
		};

		const sizes = {
			sm: "px-3 py-1.5 text-xs",
			md: "px-4 py-3 text-sm",
			lg: "px-6 py-4 text-base",
		};

		const classes = cn(
			"inline-flex items-center justify-center rounded-default font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
			variants[variant],
			sizes[size],
			loading && "pointer-events-none opacity-70",
			className,
		);

		// Radix Slot requires exactly one element child, so the spinner must never
		// be rendered alongside `asChild` (rendered links keep their own content).
		const content = asChild ? (
			props.children
		) : (
			<>
				{loading && (
					<Spinner
						size="sm"
						label="Loading"
						className="text-current"
					/>
				)}
				{props.children}
			</>
		);

		return (
			<Comp
				ref={ref}
				disabled={disabled || loading}
				aria-busy={loading || undefined}
				className={classes}
				{...props}
			>
				{content}
			</Comp>
		);
	},
);

Button.displayName = "Button";

export { Button };