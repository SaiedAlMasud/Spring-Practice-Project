import type { HrDashboard } from "../../types/dashboard";
import HrActivityCard from "./HrActivityCard";
import HrKpiGrid from "./HrKpiGrid";
import HrPolicyProgressCard from "./HrPolicyProgressCard";
import HrRecentAnnouncementsCard from "./HrRecentAnnouncementsCard";

export default function HrDashboardView({ data }: { data: HrDashboard }) {
	return (
		<div className="space-y-6">
			<HrKpiGrid data={data} />

			<HrActivityCard data={data} />

			<div className="grid gap-6 lg:grid-cols-3">
				<div className="lg:col-span-1">
					<HrPolicyProgressCard policies={data.policyProgress} />
				</div>
				<div className="lg:col-span-2">
					<HrRecentAnnouncementsCard
						announcements={data.recentAnnouncements}
					/>
				</div>
			</div>
		</div>
	);
}
