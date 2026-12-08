import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../../lib/utils";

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

		return (
			<Comp
				ref={ref}
				disabled={disabled || loading}
				aria-busy={loading || undefined}
				className={cn(
					"inline-flex items-center justify-center rounded-default font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
					variants[variant],
					sizes[size],
					loading && "pointer-events-none opacity-70",
					className,
				)}
				{...props}
			>
				{loading && (
					<span className="flex items-center gap-1">
						<svg
							className="animate-spin -ml-1 mr-1 h-4 w-4"
							xmlns="http://www.w3.org/2000/svg"
							fill="none"
							viewBox="0 0 24 24"
						>
							<circle
								className="opacity-25"
								cx="12"
								cy="12"
								r="10"
								stroke="currentColor"
								strokeWidth="4"
							></circle>
							<path
								className="opacity-75"
								fill="currentColor"
								d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.96 7.96 0 004 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
							></path>
						</svg>
					</span>
				)}
				{props.children}
			</Comp>
		);
	},
);

Button.displayName = "Button";

export { Button };