import { Archive, BarChart3, Eye, Pencil } from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "../lib/utils";
import type { Announcement } from "../types/announcement";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { Table, Tbody, Td, Th, Thead, Tr } from "./ui/table";
import { formatDate } from "./dashboard/helpers";

type ManageStatus = "ACTIVE" | "EXPIRED" | "ARCHIVED";

const statusConfig: Record<
	ManageStatus,
	{ label: string; variant: "active" | "expired" | "archived" }
> = {
	ACTIVE: { label: "Active", variant: "active" },
	EXPIRED: { label: "Expired", variant: "expired" },
	ARCHIVED: { label: "Archived", variant: "archived" },
};

function getStatus(announcement: Announcement): ManageStatus {
	if (announcement.archived) {
		return "ARCHIVED";
	}

	if (new Date(announcement.expiresAt).getTime() < Date.now()) {
		return "EXPIRED";
	}

	return "ACTIVE";
}

function typeLabel(announcement: Announcement): string {
	return announcement.type === "POLICY" ? "Policy" : "General";
}

interface ItemActionsProps {
	announcement: Announcement;
	archiving: boolean;
	onArchive: (announcement: Announcement) => void;
	showLabels?: boolean;
}

function ItemActions({
	announcement,
	archiving,
	onArchive,
	showLabels = false,
}: ItemActionsProps) {
	const iconClassName = "h-4 w-4";

	const buttonClassName = cn(
		showLabels ? "gap-2" : "h-8 w-8 p-0",
	);

	const label = (text: string) =>
		showLabels ? <span>{text}</span> : null;

	return (
		<>
			<Button
				asChild
				variant="ghost"
				size="sm"
				className={buttonClassName}
				title="View"
				aria-label={showLabels ? undefined : "View announcement"}
			>
				<Link to={`/announcements/${announcement.id}`}>
					<Eye className={iconClassName} aria-hidden="true" />
					{label("View")}
				</Link>
			</Button>

			<Button
				asChild
				variant="ghost"
				size="sm"
				className={buttonClassName}
				title="Edit"
				aria-label={showLabels ? undefined : "Edit announcement"}
			>
				<Link to={`/announcements/${announcement.id}/edit`}>
					<Pencil className={iconClassName} aria-hidden="true" />
					{label("Edit")}
				</Link>
			</Button>

			{announcement.type === "POLICY" && (
				<Button
					asChild
					variant="ghost"
					size="sm"
					className={buttonClassName}
					title="Tracking"
					aria-label={showLabels ? undefined : "Acknowledgement tracking"}
				>
					<Link
						to={`/announcements/${announcement.id}/acknowledgement-tracking`}
					>
						<BarChart3 className={iconClassName} aria-hidden="true" />
						{label("Tracking")}
					</Link>
				</Button>
			)}

			{!announcement.archived && (
				<Button
					variant="ghost"
					size="sm"
					className={cn(
						buttonClassName,
						"text-danger hover:bg-danger-light",
					)}
					title="Archive"
					aria-label={showLabels ? undefined : "Archive announcement"}
					onClick={() => onArchive(announcement)}
					loading={archiving}
					disabled={archiving}
				>
					{!archiving && (
						<Archive className={iconClassName} aria-hidden="true" />
					)}
					{label("Archive")}
				</Button>
			)}
		</>
	);
}

interface ManageAnnouncementsTableProps {
	announcements: Announcement[];
	archivingId: number | null;
	onArchive: (announcement: Announcement) => void;
}

export function ManageAnnouncementsTable({
	announcements,
	archivingId,
	onArchive,
}: ManageAnnouncementsTableProps) {
	return (
		<>
			<div className="hidden overflow-hidden rounded-card border border-border bg-surface md:block">
				<Table>
					<Thead>
						<Tr className="border-0 hover:bg-transparent">
							<Th>Title</Th>
							<Th>Type</Th>
							<Th>Status</Th>
							<Th className="hidden lg:table-cell">Department</Th>
							<Th className="hidden lg:table-cell">Created</Th>
							<Th className="hidden lg:table-cell">Expires</Th>
							<Th className="text-right">Actions</Th>
						</Tr>
					</Thead>

					<Tbody>
						{announcements.map((announcement) => {
							const status = statusConfig[getStatus(announcement)];

							return (
								<Tr key={announcement.id}>
									<Td className="max-w-[20rem]">
										<Link
											to={`/announcements/${announcement.id}`}
											className="block truncate font-medium text-text-primary underline-offset-4 hover:underline"
											title={announcement.title}
										>
											{announcement.title}
										</Link>
									</Td>

									<Td>
										<Badge
											variant={
												announcement.type === "POLICY"
													? "policy"
													: "general"
											}
										>
											{typeLabel(announcement)}
										</Badge>
									</Td>

									<Td>
										<Badge variant={status.variant}>
											{status.label}
										</Badge>
									</Td>

									<Td className="hidden text-text-secondary lg:table-cell">
										{announcement.targetDepartmentName ??
											"All departments"}
									</Td>

									<Td className="hidden whitespace-nowrap text-text-secondary lg:table-cell">
										{formatDate(announcement.createdAt)}
									</Td>

									<Td className="hidden whitespace-nowrap text-text-secondary lg:table-cell">
										{formatDate(announcement.expiresAt)}
									</Td>

									<Td>
										<div className="flex items-center justify-end gap-1">
											<ItemActions
												announcement={announcement}
												archiving={
													archivingId === announcement.id
												}
												onArchive={onArchive}
											/>
										</div>
									</Td>
								</Tr>
							);
						})}
					</Tbody>
				</Table>
			</div>

			<div className="space-y-3 md:hidden">
				{announcements.map((announcement) => {
					const status = statusConfig[getStatus(announcement)];

					return (
						<div
							key={announcement.id}
							className="rounded-card border border-border bg-surface p-4 shadow-sm"
						>
							<div className="flex flex-wrap items-center gap-2">
								<Badge
									variant={
										announcement.type === "POLICY"
											? "policy"
											: "general"
									}
								>
									{typeLabel(announcement)}
								</Badge>
								<Badge variant={status.variant}>
									{status.label}
								</Badge>
							</div>

							<Link
								to={`/announcements/${announcement.id}`}
								className="mt-3 block break-words text-sm font-semibold text-text-primary underline-offset-4 hover:underline"
							>
								{announcement.title}
							</Link>

							<dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
								<div>
									<dt className="text-text-muted">
										Department
									</dt>
									<dd className="text-text-secondary">
										{announcement.targetDepartmentName ??
											"All departments"}
									</dd>
								</div>
								<div>
									<dt className="text-text-muted">Created</dt>
									<dd className="text-text-secondary">
										{formatDate(announcement.createdAt)}
									</dd>
								</div>
								<div>
									<dt className="text-text-muted">Expires</dt>
									<dd className="text-text-secondary">
										{formatDate(announcement.expiresAt)}
									</dd>
								</div>
							</dl>

							<div className="mt-4 flex flex-wrap items-center gap-1 border-t border-border-subtle pt-3">
								<ItemActions
									announcement={announcement}
									archiving={archivingId === announcement.id}
									onArchive={onArchive}
									showLabels
								/>
							</div>
						</div>
					);
				})}
			</div>
		</>
	);
}

export function ManageAnnouncementsTableSkeleton() {
	return (
		<>
			<div className="hidden rounded-card border border-border bg-surface p-4 md:block">
				<div className="space-y-3">
					{[...Array(5)].map((_, index) => (
						<Skeleton key={index} className="h-10 w-full" />
					))}
				</div>
			</div>

			<div className="space-y-3 md:hidden">
				{[...Array(3)].map((_, index) => (
					<Skeleton key={index} className="h-44 w-full" />
				))}
			</div>
		</>
	);
}
