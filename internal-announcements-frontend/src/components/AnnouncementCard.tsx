import { Link } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import type { Announcement } from "../types/announcement";

interface AnnouncementCardProps {
	announcement: Announcement;
	isHR: boolean;
	onArchive?: (id: number) => void;
	isArchiving?: (id: number) => boolean;
}

function formatDate(iso: string): string {
	const date = new Date(iso);

	if (Number.isNaN(date.getTime())) {
		return "Date unavailable";
	}

	return date.toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
	});
}

function daysUntilExpiry(expiresAt: string): number {
	return Math.ceil(
		(new Date(expiresAt).getTime() - new Date().getTime()) /
			(1000 * 60 * 60 * 24),
	);
}

export function AnnouncementCard({
	announcement,
	isHR,
	onArchive,
	isArchiving,
}: AnnouncementCardProps) {
	const {
		title,
		body,
		type,
		expiresAt,
		createdAt,
		acknowledged,
		targetDepartmentName,
		archived,
	} = announcement;

	const isExpired = new Date(expiresAt) < new Date();
	const daysLeft = daysUntilExpiry(expiresAt);
	const expiryLabel = isExpired
		? "Expired"
		: `Expires in ${daysLeft} day${daysLeft !== 1 ? "s" : ""}`;

	return (
		<Card className="p-5 sm:p-6">
			<Link to={`/announcements/${announcement.id}`} className="block">
				<div className="flex flex-wrap items-center gap-2 mb-3">
					<Badge variant={type === "POLICY" ? "policy" : "general"}>
						{type}
					</Badge>

					{targetDepartmentName && (
						<Badge
							variant="general"
							className="bg-surface/50 text-text-muted border border-border text-xs"
						>
							{targetDepartmentName}
						</Badge>
					)}

					{isHR && archived && (
						<Badge
							variant="general"
							className="bg-surface/50 text-text-muted border border-border text-xs"
						>
							Archived
						</Badge>
					)}

					{isHR && !archived && isExpired && (
						<Badge variant="expired" className="text-xs">
							Expired
						</Badge>
					)}
				</div>

				<h3 className="text-sm font-semibold text-text-primary truncate mb-2">
					{title}
				</h3>

				{body && (
					<p className="line-clamp-2 text-sm leading-6 text-text-secondary mb-4">
						{body}
					</p>
				)}

				<div className="flex flex-wrap items-center gap-3 text-xs text-text-muted">
					<span>Posted {formatDate(createdAt)}</span>
					<span>• {expiryLabel}</span>

					{acknowledged && (
						<Badge variant="active" className="text-xs">
							Acknowledged
						</Badge>
					)}
				</div>
			</Link>

			{isHR && (
				<div className="mt-4 flex flex-wrap items-center gap-2">
					<Link
						to={`/announcements/${announcement.id}/edit`}
						className="rounded-default border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface/50 transition-colors"
						onClick={(event) => event.stopPropagation()}
					>
						Edit
					</Link>

					{type === "POLICY" && (
						<Link
							to={`/announcements/${announcement.id}/acknowledgement-tracking`}
							className="rounded-default border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface/50 transition-colors"
							onClick={(event) => event.stopPropagation()}
						>
							Track
						</Link>
					)}

					<Button
						variant="danger"
						size="sm"
						onClick={(event) => {
							event.stopPropagation();
							void onArchive?.(announcement.id);
						}}
						disabled={isArchiving?.(announcement.id)}
					>
						{isArchiving?.(announcement.id) ? "Archiving..." : "Archive"}
					</Button>
				</div>
			)}
		</Card>
	);
}
