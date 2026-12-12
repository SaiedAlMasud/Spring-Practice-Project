"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "./button";

interface PaginationProps {
	page: number;
	totalPages: number;
	onPageChange: (page: number) => void;
	className?: string;
}

export function Pagination({ page, totalPages, onPageChange, className }: PaginationProps) {
	if (totalPages <= 1) {
		return null;
	}

	return (
		<nav
			aria-label="Pagination"
			className={cn("flex flex-wrap items-center justify-center gap-2", className)}
		>
			<Button
				variant="secondary"
				size="sm"
				onClick={() => onPageChange(Math.max(0, page - 1))}
				disabled={page === 0}
			>
				<ChevronLeft className="h-4 w-4 mr-1" />
				Previous
			</Button>
			<span className="px-2 text-xs text-text-secondary">
				Page {page + 1} of {totalPages}
			</span>
			<Button
				variant="secondary"
				size="sm"
				onClick={() => onPageChange(Math.min(totalPages - 1, page + 1))}
				disabled={page + 1 >= totalPages}
			>
				Next<ChevronRight className="h-4 w-4 ml-1" />
			</Button>
		</nav>
	);
}