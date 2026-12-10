import { Link, useNavigate } from "react-router-dom";

import type {
	AnnouncementStatus,
	HrDashboard,
} from "../../types/dashboard";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
	Card,
	CardHeader,
	CardTitle,
} from "../ui/card";
import { EmptyState } from "../ui/empty-state";
import {
	Table,
	Tbody,
	Td,
	Th,
	Thead,
	Tr,
} from "../ui/table";
import { formatDate } from "./helpers";

const statusVariants: Record<
	AnnouncementStatus,
	"active" | "expired" | "archived"
> = {
	ACTIVE: "active",
	EXPIRED: "expired",
	ARCHIVED: "archived",
};

function statusLabel(status: AnnouncementStatus): string {
	return status.charAt(0) + status.slice(1).toLowerCase();
}

interface HrRecentAnnouncementsCardProps {
	announcements: HrDashboard["recentAnnouncements"];
}

export default function HrRecentAnnouncementsCard({
	announcements,
}: HrRecentAnnouncementsCardProps) {
	const navigate = useNavigate();

	return (
		<Card className="flex h-full flex-col">
			<CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-4">
				<div className="min-w-0">
					<CardTitle className="text-lg">Recent announcements</CardTitle>
					<p className="mt-1 text-sm text-text-secondary">
						The latest announcements created by HR.
					</p>
				</div>

				<Button asChild variant="ghost" size="sm" className="shrink-0">
					<Link to="/announcements">View all</Link>
				</Button>
			</CardHeader>

			<div className="px-6 pb-6">
				{announcements.length === 0 ? (
					<EmptyState
						title="No announcements yet"
						description="Announcements you create will show up here."
						className="border-0 bg-transparent p-0"
					/>
				) : (
					<Table>
						<Thead>
							<Tr className="border-0 hover:bg-transparent">
								<Th>Title</Th>
								<Th>Type</Th>
								<Th>Status</Th>
								<Th className="hidden sm:table-cell">Department</Th>
								<Th>Date</Th>
							</Tr>
						</Thead>

						<Tbody>
							{announcements.map((item) => (
								<Tr
									key={item.id}
									className="cursor-pointer"
									onClick={() => navigate(`/announcements/${item.id}`)}
								>
									<Td className="max-w-[18rem]">
										<Link
											to={`/announcements/${item.id}`}
											onClick={(event) => event.stopPropagation()}
											className="block truncate font-medium text-text-primary underline-offset-4 hover:underline"
										>
											{item.title}
										</Link>
									</Td>

									<Td>
										<Badge
											variant={
												item.type === "POLICY" ? "policy" : "general"
											}
										>
											{item.type === "POLICY" ? "Policy" : "General"}
										</Badge>
									</Td>

									<Td>
										<Badge variant={statusVariants[item.status]}>
											{statusLabel(item.status)}
										</Badge>
									</Td>

									<Td className="hidden text-text-secondary sm:table-cell">
										{item.targetDepartmentName ?? "All departments"}
									</Td>

									<Td className="whitespace-nowrap text-text-secondary">
										{formatDate(item.createdAt)}
									</Td>
								</Tr>
							))}
						</Tbody>
					</Table>
				)}
			</div>
		</Card>
	);
}
