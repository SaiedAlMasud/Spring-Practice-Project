"use client";

import { Search } from "lucide-react";
import { cn } from "../../lib/utils";
import { Input } from "./input";

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	className?: string;
}

export function SearchInput({ className, ...props }: SearchInputProps) {
	return (
		<div className={cn("relative", className)}>
			<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
			<Input
				type="search"
				placeholder="Search..."
				className={cn("pl-10", className)}
				{...props}
			/>
		</div>
	);
}