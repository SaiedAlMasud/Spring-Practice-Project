import type { HrDashboard } from "../../types/dashboard";
import { StatCard } from "../ui/stat-card";

interface HrKpiGridProps {
	data: HrDashboard;
}

export default function HrKpiGrid({ data }: HrKpiGridProps) {
	const cards = [
		{
			title: "Employees",
			value: data.totalEmployees,
			description: "Registered employees",
		},
		{
			title: "Total announcements",
			value: data.totalAnnouncements,
			description: "All announcements ever created",
		},
		{
			title: "Active",
			value: data.activeAnnouncements,
			description: "Currently visible to employees",
		},
		{
			title: "Archived",
			value: data.archivedAnnouncements,
			description: "Removed from the employee feed",
		},
		{
			title: "Expired",
			value: data.expiredAnnouncements,
			description: "Past their expiry date",
		},
		{
			title: "This month",
			value: data.announcementsThisMonth,
			description: "Created this calendar month",
		},
		{
			title: "General",
			value: data.generalAnnouncements,
			description: "General announcements",
		},
		{
			title: "Policy",
			value: data.policyAnnouncements,
			description: "Policies needing acknowledgement",
		},
	];

	return (
		<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
			{cards.map((card) => (
				<StatCard
					key={card.title}
					title={card.title}
					value={card.value}
					description={card.description}
				/>
			))}
		</div>
	);
}
