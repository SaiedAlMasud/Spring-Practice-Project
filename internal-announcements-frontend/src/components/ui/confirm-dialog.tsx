"use client";

import { Button } from "./button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTrigger,
} from "./dialog";

interface ConfirmDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title?: string;
	description?: string;
	confirmLabel?: string;
	cancelLabel?: string;
	onConfirm: () => void;
	destructive?: boolean;
	className?: string;
}

export function ConfirmDialog({
	open,
	onOpenChange,
	title = "Are you sure?",
	description,
	confirmLabel = "Confirm",
	cancelLabel = "Cancel",
	onConfirm,
	destructive = false,
	className,
}: ConfirmDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogTrigger className="hidden" />
			<DialogContent className={className}>
				<DialogHeader>{title}</DialogHeader>
				{description && <DialogDescription>{description}</DialogDescription>}
				<div className="flex justify-end gap-2 mt-6">
					<Button variant="secondary" onClick={() => onOpenChange(false)}>
						{cancelLabel}
					</Button>
					<Button
						variant={destructive ? "danger" : "primary"}
						onClick={() => {
							onConfirm();
							onOpenChange(false);
						}}
					>
						{confirmLabel}
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
}