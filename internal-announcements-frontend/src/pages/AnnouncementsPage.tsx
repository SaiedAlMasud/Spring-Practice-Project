import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import {
	getAnnouncements,
	getManagedAnnouncements,
} from "../services/announcementService";
import api from "../services/api";
import type { Announcement, AnnouncementType } from "../types/announcement";
import { AnnouncementCard } from "../components/AnnouncementCard";
import { Button } from "../components/ui/button";
import { EmptyState } from "../components/ui/empty-state";
import { ErrorState } from "../components/ui/error-state";
import { PageHeader } from "../components/ui/page-header";
import { Pagination } from "../components/ui/pagination";
import { SearchInput } from "../components/ui/search-input";
import { Skeleton } from "../components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";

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
	const [actionError, setActionError] = useState("");
	const [actionSuccess, setActionSuccess] = useState("");
	const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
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
		const confirmed = window.confirm(
			`Are you sure you want to archive "${announcement.title}"?`,
		);

		if (!confirmed) {
			return;
		}

		setActionError("");
		setActionSuccess("");
		setActionLoadingId(announcement.id);

		try {
			await api.patch(`/announcements/${announcement.id}/archive`);

			setActionSuccess("Announcement archived successfully.");
			setReloadKey((current) => current + 1);
		} catch (error: unknown) {
			if (axios.isAxiosError(error)) {
				const status = error.response?.status;

				if (status === 401) {
					setActionError("Your session has expired. Please log in again.");
				} else if (status === 403) {
					setActionError("Only HR can archive announcements.");
				} else if (status === 404) {
					setActionError("Announcement not found.");
				} else if (status === 409) {
					setActionError("This announcement is already archived.");
				} else {
					setActionError(
						error.response?.data?.message ??
							"Failed to archive announcement.",
					);
				}
			} else {
				setActionError("An unexpected error occurred while archiving.");
			}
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

	return (
		<main className="min-h-[calc(100vh-4rem)] bg-background px-4 py-8 sm:px-6 lg:px-8">
			<div className="mx-auto max-w-5xl">
				<PageHeader
					title="Announcements"
					description="Company updates and policies in one place."
				/>

				<div
					className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
				>
					<SearchInput
						placeholder="Search announcements..."
						value={search}
						onChange={(event) => handleSearchChange(event.target.value)}
					/>

					<Tabs className="w-full sm:w-auto">
						<TabsList>
							<TabsTrigger
								active={type === ""}
								onClick={() => handleTypeChange("")}
							>
								All
							</TabsTrigger>
							<TabsTrigger
								active={type === "GENERAL"}
								onClick={() => handleTypeChange("GENERAL")}
							>
								General
							</TabsTrigger>
							<TabsTrigger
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

				{actionError && (
					<div
						role="alert"
						className="mb-4 rounded-lg border border-danger-light bg-danger-light p-4 text-sm text-danger-text"
					>
						{actionError}
					</div>
				)}

				{actionSuccess && (
					<div
						role="status"
						className="mb-4 rounded-lg border border-success-light bg-success-light p-4 text-sm text-success-text"
					>
						{actionSuccess}
					</div>
				)}

				{loading && !error && (
					<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{[...Array(5)].map((_, index) => (
							<Skeleton key={index} className="h-56" />
						))}
					</div>
				)}

				{!loading && !error && announcements.length === 0 && (
					<EmptyState
						title="No announcements found"
						description="Try another search term or select a different type."
						action={
							search || type ? (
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
						<div className="space-y-4">
							{announcements.map((announcement) => (
								<AnnouncementCard
									key={announcement.id}
									announcement={announcement}
									isHR={isHR}
									onArchive={() => void handleArchive(announcement)}
									isArchiving={(id) =>
										actionLoadingId === id
									}
								/>
							))}
						</div>

						{totalPages > 1 && (
							<Pagination
								page={page}
								totalPages={totalPages}
								onPageChange={setPage}
							/>
						)}
					</>
				)}
			</div>
		</main>
	);
}
