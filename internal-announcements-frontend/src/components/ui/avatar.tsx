import { cn } from "../../lib/utils";

interface AvatarProps {
	name: string;
	src?: string;
	size?: "sm" | "md" | "lg";
	className?: string;
}

const sizes = {
	sm: "h-8 w-8 text-xs",
	md: "h-10 w-10 text-sm",
	lg: "h-12 w-12 text-base",
};

function getInitials(name: string) {
	return (
		name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((part) => part[0])
			.join("")
			.toUpperCase() || "?"
	);
}

export function Avatar({
	name,
	src,
	size = "md",
	className,
}: AvatarProps) {
	return (
		<div
			role="img"
			aria-label={`${name} avatar`}
			className={cn(
				"inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-light font-semibold text-primary",
				sizes[size],
				className,
			)}
		>
			{src ? (
				<img src={src} alt="" className="h-full w-full object-cover" />
			) : (
				getInitials(name)
			)}
		</div>
	);
}
