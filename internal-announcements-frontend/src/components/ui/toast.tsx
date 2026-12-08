"use client";

import { Toaster } from "sonner";

export function Toast() {
	return (
		<Toaster
			position="top-right"
			className="z-[100]"
			theme="light"
			toastOptions={{
				style: {
					backgroundColor: "var(--color-surface)",
					color: "var(--color-text-primary)",
					borderColor: "var(--color-border)",
				},
				classNames: {
					toast: "rounded-default shadow-md",
					success: "border-l-4 border-l-success",
					error: "border-l-4 border-l-danger",
					info: "border-l-4 border-l-info",
					warning: "border-l-4 border-l-warning",
				},
			}}
			closeButton
		/>
	);
}