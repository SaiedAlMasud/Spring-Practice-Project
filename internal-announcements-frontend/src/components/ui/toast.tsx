"use client";

import { Toaster } from "sonner";

export function Toast() {
	return (
		<Toaster
			position="top-right"
			className="z-[100]"
			richColors
			closeButton
		/>
	);
}