import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
	getAnnouncements,
	getManagedAnnouncements,
} from "../services/announcementService";
import api from "../services/api";
import { toast } from "../lib/toast";
import type { Announcement, AnnouncementType } from "../types/announcement";
import { AnnouncementCard } from "../components/AnnouncementCard";
import {
	ManageAnnouncementsTable,
	ManageAnnouncementsTableSkeleton,
} from "../components/ManageAnnouncementsTable";
import { Button } from "../components/ui/button";
import { ConfirmDialog } from "../components/ui/confirm-dialog";
import { EmptyState } from "../components/ui/empty-state";
import { ErrorState } from "../components/ui/error-state";
import { PageHeader } from "../components/ui/page-header";
import { Pagination } from "../components/ui/pagination";
import { SearchInput } from "../components/ui/search-input";
import { Skeleton } from "../components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";

function getArchiveErrorMessage(error: unknown): string {
	if (axios.isAxiosError(error)) {
		const status = error.response?.status;

		if (!error.response) {
			return "Backend connection failed. Check that the backend is running.";
		}

		if (status === 401) {
			return "Your session has expired. Please log in again.";
		}

		if (status === 403) {
			return "Only HR can archive announcements.";
		}

		if (status === 404) {
			return "Announcement not found.";
		}

		if (status === 409) {
			return "This announcement is already archived.";
		}

		const data = error.response.data as { message?: string } | undefined;

		return data?.message ?? "Failed to archive announcement.";
	}

	return "An unexpected error occurred while archiving.";
}

export default function AnnouncementsPage() {
	const { user } = useAuth();
	const isHR = user?.role === "HR";

	const [announcements, setAnnouncements] = useState<Announcement[]>([]);
	const [search, setSearch] = useState("");
	const [type, setType] = useState<"" | AnnouncementType>("");
	const [page, setPage] = useState(0);
	const [totalPages, setTotalPages] = useState(0);

	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
	const [archiveTarget, setArchiveTarget] = useState<Announcement | null>(null);
	const [reloadKey, setReloadKey] = useState(0);

	const loadAnnouncements = useCallback(async () => {
		setLoading(true);
		setError("");

		try {
			const fetchAnnouncements = isHR
				? getManagedAnnouncements
				: getAnnouncements;

			const result = await fetchAnnouncements({
				search: search.trim() || undefined,
				type: type || undefined,
				page,
				size: 10,
			});

			setAnnouncements(result.content);
			setTotalPages(result.totalPages);
		} catch (err: unknown) {
			if (axios.isAxiosError(err)) {
				const status = err.response?.status;

				if (!err.response) {
					setError(
						"Backend connection failed. Check that the backend is running.",
					);
				} else if (status === 401) {
					setError("Your session has expired. Please log in again.");
				} else if (status === 403) {
					setError("Access denied. Check your permissions.");
				} else if (status === 404) {
					setError("Announcement API was not found.");
				} else {
					setError(`Failed to load announcements. HTTP status: ${status}`);
				}
			} else {
				setError("An unexpected error occurred.");
			}
		} finally {
			setLoading(false);
		}
	}, [search, type, page, reloadKey, isHR]);

	useEffect(() => {
		void loadAnnouncements();
	}, [loadAnnouncements]);

	const handleArchive = async (announcement: Announcement) => {
		setActionLoadingId(announcement.id);

		try {
			await api.patch(`/announcements/${announcement.id}/archive`);

			toast.success(`"${announcement.title}" was archived.`);
			setReloadKey((current) => current + 1);
		} catch (error: unknown) {
			toast.error(getArchiveErrorMessage(error));
		} finally {
			setActionLoadingId(null);
		}
	};

	const handleSearchChange = (value: string) => {
		setSearch(value);
		setPage(0);
	};

	const handleTypeChange = (value: string) => {
		setType(value as "" | AnnouncementType);
		setPage(0);
	};

	const clearFilters = () => {
		setSearch("");
		setType("");
		setPage(0);
	};

	const hasActiveFilters = search.trim() !== "" || type !== "";

	return (
		<main className="min-h-[calc(100vh-4rem)] bg-background px-4 py-8 sm:px-6 lg:px-8">
			<div className="mx-auto max-w-6xl">
				<PageHeader
					title={isHR ? "Manage announcements" : "Announcements"}
					description={
						isHR
							? "Create, review, and archive company announcements."
							: "Company updates and policies in one place."
					}
					actions={
						isHR ? (
							<Button asChild>
								<Link to="/announcements/create">
									<Plus
										className="mr-2 h-4 w-4"
										aria-hidden="true"
									/>
									New announcement
								</Link>
							</Button>
						) : undefined
					}
				/>

				<div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<SearchInput
						className="w-full sm:max-w-xs"
						placeholder="Search announcements..."
						value={search}
						onChange={(event) => handleSearchChange(event.target.value)}
					/>

					<Tabs className="w-full sm:w-auto">
						<TabsList className="w-full justify-between sm:w-auto">
							<TabsTrigger
								className="flex-1 sm:flex-none"
								active={type === ""}
								onClick={() => handleTypeChange("")}
							>
								All
							</TabsTrigger>
							<TabsTrigger
								className="flex-1 sm:flex-none"
								active={type === "GENERAL"}
								onClick={() => handleTypeChange("GENERAL")}
							>
								General
							</TabsTrigger>
							<TabsTrigger
								className="flex-1 sm:flex-none"
								active={type === "POLICY"}
								onClick={() => handleTypeChange("POLICY")}
							>
								Policy
							</TabsTrigger>
						</TabsList>
					</Tabs>
				</div>

				{error && (
					<ErrorState
						title="Unable to load announcements"
						description={error}
						onRetry={() => setReloadKey((current) => current + 1)}
					/>
				)}

				{loading && !error && (
					<>
						{isHR ? (
							<ManageAnnouncementsTableSkeleton />
						) : (
							<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
								{[...Array(5)].map((_, index) => (
									<Skeleton key={index} className="h-56" />
								))}
							</div>
						)}
					</>
				)}

				{!loading && !error && announcements.length === 0 && (
					<EmptyState
						title="No announcements found"
						description="Try another search term or select a different type."
						action={
							hasActiveFilters ? (
								<Button
									variant="secondary"
									size="sm"
									onClick={clearFilters}
								>
									Clear filters
								</Button>
							) : undefined
						}
					/>
				)}

				{!loading && !error && announcements.length > 0 && (
					<>
						{isHR ? (
							<ManageAnnouncementsTable
								announcements={announcements}
								archivingId={actionLoadingId}
								onArchive={(announcement) =>
									setArchiveTarget(announcement)
								}
							/>
						) : (
							<div className="space-y-4">
								{announcements.map((announcement) => (
									<AnnouncementCard
										key={announcement.id}
										announcement={announcement}
										isHR={false}
									/>
								))}
							</div>
						)}

						{totalPages > 1 && (
							<Pagination
								className="mt-6"
								page={page}
								totalPages={totalPages}
								onPageChange={setPage}
							/>
						)}
					</>
				)}
			</div>

			<ConfirmDialog
				open={archiveTarget !== null}
				onOpenChange={(open) => {
					if (!open) {
						setArchiveTarget(null);
					}
				}}
				title="Archive announcement"
				description={
					archiveTarget
						? `"${archiveTarget.title}" will be archived and removed from the employee feed.`
						: undefined
				}
				confirmLabel="Archive"
				cancelLabel="Cancel"
				destructive
				onConfirm={() => {
					if (archiveTarget) {
						void handleArchive(archiveTarget);
					}
				}}
			/>
		</main>
	);
}
