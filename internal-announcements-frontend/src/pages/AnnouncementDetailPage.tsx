import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import {
	ArrowLeft,
	Building2,
	CalendarDays,
	Clock,
	User,
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

import { useAuth } from "../context/AuthContext";
import {
	acknowledgePolicy,
	getAnnouncement,
} from "../services/announcementService";
import type { Announcement } from "../types/announcement";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { ConfirmDialog } from "../components/ui/confirm-dialog";
import { ErrorState } from "../components/ui/error-state";
import { PageHeader } from "../components/ui/page-header";
import { Skeleton } from "../components/ui/skeleton";

interface AcknowledgeResponse {
	announcementId: number;
	message: string;
	readAt: string;
}

const BODY_LINE_WIDTHS = [
	"w-full",
	"w-full",
	"w-11/12",
	"w-full",
	"w-10/12",
	"w-3/4",
];

function formatDate(value: string): string {
	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return "Date unavailable";
	}

	return date.toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
	});
}

function expiryLabel(value: string): string {
	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return "Expiry unavailable";
	}

	const remainingMs = date.getTime() - Date.now();

	if (remainingMs <= 0) {
		return "Expired";
	}

	const days = Math.floor(remainingMs / (1000 * 60 * 60 * 24));

	if (days === 0) {
		return "Expires today";
	}

	return `Expires in ${days} day${days === 1 ? "" : "s"}`;
}

function isExpired(value: string): boolean {
	const date = new Date(value);

	return !Number.isNaN(date.getTime()) && date.getTime() <= Date.now();
}

function MetaItem({
	icon,
	label,
	children,
	className,
}: {
	icon: ReactNode;
	label: string;
	children: ReactNode;
	className?: string;
}) {
	return (
		<span className="inline-flex min-w-0 max-w-full items-center gap-1.5">
			<span className="shrink-0 text-text-muted" aria-hidden="true">
				{icon}
			</span>
			<span className="sr-only">{label}</span>
			<span className={className}>{children}</span>
		</span>
	);
}

export default function AnnouncementDetailPage() {
	const { user } = useAuth();
	const isEmployee = user?.role === "EMPLOYEE";

	const { id } = useParams<{ id: string }>();

	const [announcement, setAnnouncement] = useState<Announcement | null>(null);
	const [acknowledgedAt, setAcknowledgedAt] = useState<string | null>(null);

	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [confirmOpen, setConfirmOpen] = useState(false);

	const [error, setError] = useState("");
	const [notFound, setNotFound] = useState(false);
	const [reloadKey, setReloadKey] = useState(0);

	useEffect(() => {
		let cancelled = false;

		async function loadAnnouncement() {
			if (!id || !/^\d+$/.test(id)) {
				if (!cancelled) {
					setNotFound(true);
					setLoading(false);
				}
				return;
			}

			setLoading(true);
			setError("");
			setNotFound(false);

			try {
				const result = await getAnnouncement(Number(id));

				if (!cancelled) {
					setAnnouncement(result);
				}
			} catch (err: unknown) {
				if (!cancelled) {
					if (axios.isAxiosError(err)) {
						if (!err.response) {
							setError("Unable to connect to the server.");
						} else if (err.response.status === 404) {
							setNotFound(true);
						} else if (err.response.status === 403) {
							setError(
								"You do not have permission to view this announcement.",
							);
						} else if (err.response.status === 401) {
							setError("Your session has expired. Please log in again.");
						} else {
							setError("Unable to load announcement. Please try again.");
						}
					} else {
						setError("An unexpected error occurred.");
					}
				}
			} finally {
				if (!cancelled) {
					setLoading(false);
				}
			}
		}

		void loadAnnouncement();

		return () => {
			cancelled = true;
		};
	}, [id, reloadKey]);

	const handleAcknowledge = async () => {
		if (
			!isEmployee ||
			!announcement ||
			announcement.type !== "POLICY" ||
			announcement.acknowledged ||
			submitting
		) {
			return;
		}

		setSubmitting(true);

		try {
			const result = (await acknowledgePolicy(
				announcement.id,
			)) as AcknowledgeResponse | undefined;

			setAnnouncement((previous) =>
				previous ? { ...previous, acknowledged: true } : previous,
			);

			setAcknowledgedAt(
				typeof result?.readAt === "string"
					? result.readAt
					: new Date().toISOString(),
			);

			toast.success("Policy acknowledged successfully.");
		} catch (err: unknown) {
			if (axios.isAxiosError(err)) {
				const status = err.response?.status;

				if (!err.response) {
					toast.error("Unable to connect to the server.");
				} else if (status === 409) {
					setAnnouncement((previous) =>
						previous ? { ...previous, acknowledged: true } : previous,
					);
					toast.info("This policy has already been acknowledged.");
				} else if (status === 401) {
					toast.error("Your session has expired. Please log in again.");
				} else if (status === 403) {
					toast.error("You are not allowed to acknowledge this policy.");
				} else if (status === 404) {
					toast.error("Announcement not found.");
				} else {
					toast.error(
						err.response.data?.message ??
							"Unable to acknowledge policy. Please try again.",
					);
				}
			} else {
				toast.error("An unexpected error occurred.");
			}
		} finally {
			setSubmitting(false);
		}
	};

	if (loading) {
		return (
			<div className="mx-auto w-full max-w-3xl">
				<Skeleton className="mb-4 h-4 w-40" />
				<Skeleton className="mb-2 h-6 w-56" />
				<Skeleton className="mb-6 h-4 w-72 max-w-full" />

				<Card className="p-6 sm:p-8">
					<Skeleton className="h-5 w-20 rounded-full" />
					<Skeleton className="mt-4 h-8 w-3/4 max-w-full" />
					<Skeleton className="mt-2 h-8 w-1/2 max-w-full" />

					<div className="mt-5 flex flex-wrap gap-4">
						<Skeleton className="h-3 w-36" />
						<Skeleton className="h-3 w-28" />
						<Skeleton className="h-3 w-32" />
						<Skeleton className="h-3 w-24" />
					</div>

					<div className="mt-8 space-y-3">
						{BODY_LINE_WIDTHS.map((width, index) => (
							<Skeleton key={index} className={`h-4 ${width}`} />
						))}
					</div>
				</Card>
			</div>
		);
	}

	if (notFound) {
		return (
			<div className="mx-auto w-full max-w-3xl">
				<Link
					to="/announcements"
					className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
				>
					<ArrowLeft className="h-4 w-4" aria-hidden="true" />
					Back to announcements
				</Link>

				<PageHeader
					title="Announcement details"
					description="Read the full announcement."
				/>

				<ErrorState
					title="Announcement not found"
					description="This announcement may have been removed, archived, or it is not available to you."
				/>

				<div className="mt-4">
					<Button asChild variant="secondary">
						<Link to="/announcements">
							<ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
							Back to announcements
						</Link>
					</Button>
				</div>
			</div>
		);
	}

	if (error || !announcement) {
		return (
			<div className="mx-auto w-full max-w-3xl">
				<Link
					to="/announcements"
					className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
				>
					<ArrowLeft className="h-4 w-4" aria-hidden="true" />
					Back to announcements
				</Link>

				<PageHeader
					title="Announcement details"
					description="Read the full announcement."
				/>

				<ErrorState
					title="Unable to load announcement"
					description={error || "Something went wrong."}
					onRetry={() => setReloadKey((current) => current + 1)}
				/>
			</div>
		);
	}

	const expired = isExpired(announcement.expiresAt);
	const showAcknowledgeSection =
		announcement.type === "POLICY" && isEmployee;

	return (
		<div className="mx-auto w-full max-w-3xl">
			<Link
				to="/announcements"
				className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
			>
				<ArrowLeft className="h-4 w-4" aria-hidden="true" />
				Back to announcements
			</Link>

			<PageHeader
				title="Announcement details"
				description="Read the full announcement."
			/>

			<Card>
				<div className="border-b border-border p-6 sm:p-8">
					<div className="flex flex-wrap items-center gap-2">
						<Badge
							variant={announcement.type === "POLICY" ? "policy" : "general"}
						>
							{announcement.type}
						</Badge>

						{expired && <Badge variant="expired">Expired</Badge>}

						{announcement.archived && (
							<Badge variant="archived">Archived</Badge>
						)}
					</div>

					<h2 className="mt-3 break-words text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
						{announcement.title}
					</h2>

					<div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-text-secondary">
						<MetaItem
							icon={<User className="h-3.5 w-3.5" />}
							label="Posted by"
							className="truncate font-medium text-text-secondary"
						>
							{announcement.createdByEmail}
						</MetaItem>

						<MetaItem
							icon={<CalendarDays className="h-3.5 w-3.5" />}
							label="Posted on"
							className="text-text-secondary"
						>
							{formatDate(announcement.createdAt)}
						</MetaItem>

						<MetaItem
							icon={<Clock className="h-3.5 w-3.5" />}
							label="Expiry"
							className={
								expired
									? "font-medium text-danger-text"
									: "text-text-secondary"
							}
						>
							{expiryLabel(announcement.expiresAt)} · {formatDate(announcement.expiresAt)}
						</MetaItem>

						<MetaItem
							icon={<Building2 className="h-3.5 w-3.5" />}
							label="Department"
							className="text-text-secondary"
						>
							{announcement.targetDepartmentName ?? "All departments"}
						</MetaItem>
					</div>
				</div>

				<div className="p-6 sm:p-8">
					<div className="max-w-[70ch] whitespace-pre-wrap break-words text-sm leading-7 text-text-primary sm:text-base">
						{announcement.body}
					</div>
				</div>

				{showAcknowledgeSection && (
					<div className="border-t border-border bg-background/60 p-6 sm:p-8">
						{announcement.acknowledged ? (
							<div className="flex flex-wrap items-center gap-3">
								<Badge variant="active">Acknowledged</Badge>

								<p className="text-sm text-text-primary">
									{acknowledgedAt
										? `Acknowledged on ${formatDate(acknowledgedAt)}`
										: "You have acknowledged this policy."}
								</p>
							</div>
						) : (
							<>
								<p className="text-sm leading-6 text-text-secondary">
									Please read this policy carefully before acknowledging it.
								</p>

								<Button
									className="mt-4 w-full sm:w-auto"
									onClick={() => setConfirmOpen(true)}
									loading={submitting}
								>
									{submitting
										? "Acknowledging..."
										: "I have read and acknowledge"}
								</Button>
							</>
						)}
					</div>
				)}
			</Card>

			<ConfirmDialog
				open={confirmOpen}
				onOpenChange={setConfirmOpen}
				title="Acknowledge this policy?"
				description="Confirm that you have read and understood this policy. This cannot be undone."
				confirmLabel="Acknowledge"
				onConfirm={() => void handleAcknowledge()}
			/>
		</div>
	);
}
