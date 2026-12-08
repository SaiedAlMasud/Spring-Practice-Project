import * as React from "react";
import { cn } from "../../lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
	variant?:
		| "general"
		| "policy"
		| "active"
		| "pending"
		| "expired"
		| "archived"
		| "hr"
		| "employee";
}

const badgeVariants: Record<string, string> = {
	general: "bg-badge-general-bg text-badge-general-text",
	policy: "bg-badge-policy-bg text-badge-policy-text",
	active: "bg-badge-status-active-bg text-badge-status-active-text",
	pending: "bg-badge-status-pending-bg text-badge-status-pending-text",
	expired: "bg-badge-status-expired-bg text-badge-status-expired-text",
	archived: "bg-badge-status-archived-bg text-badge-status-archived-text",
	hr: "bg-badge-hr-bg text-badge-hr-text",
	employee: "bg-badge-employee-bg text-badge-employee-text",
};

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
	({ className, variant, ...props }, ref) => {
		return (
			<span
				ref={ref}
				className={cn(
					"inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
					badgeVariants[variant ?? "general"],
					className,
				)}
				{...props}
			/>
		);
	},
);
Badge.displayName = "Badge";

export { Badge };