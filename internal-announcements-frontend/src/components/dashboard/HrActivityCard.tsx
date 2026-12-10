import { useState } from "react";
import {
	Area,
	AreaChart,
	Bar,
	BarChart,
	CartesianGrid,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";

import type { HrDashboard } from "../../types/dashboard";
import { Card, CardContent } from "../ui/card";
import { EmptyState } from "../ui/empty-state";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import {
	axisTick,
	CHART_COLORS,
	tooltipItemStyle,
	tooltipLabelStyle,
	tooltipStyle,
} from "./chartTheme";
import { shortDay, shortMonth } from "./helpers";

type ActivityView = "daily" | "monthly";

interface HrActivityCardProps {
	data: HrDashboard;
}

export default function HrActivityCard({ data }: HrActivityCardProps) {
	const [view, setView] = useState<ActivityView>("daily");

	const dailyData = data.dailyActivity.map((point) => ({
		label: shortDay(point.date),
		count: point.count,
	}));

	const monthlyData = data.monthlyActivity.map((point) => ({
		label: shortMonth(point.month),
		count: point.count,
	}));

	const activeData = view === "daily" ? dailyData : monthlyData;
	const hasActivity = activeData.some((point) => point.count > 0);

	const subtitle =
		view === "daily"
			? "Announcements created per day in the last 30 days"
			: "Announcements created per month in the last 6 months";

	return (
		<Card>
			<div className="flex flex-col gap-4 border-b border-border p-6 sm:flex-row sm:items-start sm:justify-between">
				<div className="min-w-0">
					<h2 className="text-lg font-semibold text-text-primary">Activity</h2>
					<p className="mt-1 text-sm text-text-secondary">{subtitle}</p>
				</div>

				<Tabs className="shrink-0 self-start">
					<TabsList>
						<TabsTrigger
							active={view === "daily"}
							onClick={() => setView("daily")}
							aria-pressed={view === "daily"}
						>
							Daily
						</TabsTrigger>
						<TabsTrigger
							active={view === "monthly"}
							onClick={() => setView("monthly")}
							aria-pressed={view === "monthly"}
						>
							Monthly
						</TabsTrigger>
					</TabsList>
				</Tabs>
			</div>

			<CardContent className="p-6">
				{hasActivity ? (
					<div className="h-64 w-full sm:h-72">
						<ResponsiveContainer width="100%" height="100%">
							{view === "daily" ? (
								<AreaChart
									data={dailyData}
									margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
								>
									<defs>
										<linearGradient
											id="hrActivityFill"
											x1="0"
											y1="0"
											x2="0"
											y2="1"
										>
											<stop
												offset="5%"
												stopColor={CHART_COLORS.primary}
												stopOpacity={0.25}
											/>
											<stop
												offset="95%"
												stopColor={CHART_COLORS.primary}
												stopOpacity={0}
											/>
										</linearGradient>
									</defs>

									<CartesianGrid
										strokeDasharray="3 3"
										vertical={false}
										stroke={CHART_COLORS.grid}
									/>
									<XAxis
										dataKey="label"
										tick={axisTick}
										axisLine={false}
										tickLine={false}
										minTickGap={28}
									/>
									<YAxis
										allowDecimals={false}
										tick={axisTick}
										axisLine={false}
										tickLine={false}
										width={40}
									/>
									<Tooltip
										contentStyle={tooltipStyle}
										labelStyle={tooltipLabelStyle}
										itemStyle={tooltipItemStyle}
										cursor={{ stroke: CHART_COLORS.grid }}
									/>
									<Area
										type="monotone"
										dataKey="count"
										name="Announcements"
										stroke={CHART_COLORS.primary}
										strokeWidth={2}
										fill="url(#hrActivityFill)"
										dot={false}
										activeDot={{ r: 4 }}
									/>
								</AreaChart>
							) : (
								<BarChart
									data={monthlyData}
									margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
								>
									<CartesianGrid
										strokeDasharray="3 3"
										vertical={false}
										stroke={CHART_COLORS.grid}
									/>
									<XAxis
										dataKey="label"
										tick={axisTick}
										axisLine={false}
										tickLine={false}
									/>
									<YAxis
										allowDecimals={false}
										tick={axisTick}
										axisLine={false}
										tickLine={false}
										width={40}
									/>
									<Tooltip
										contentStyle={tooltipStyle}
										labelStyle={tooltipLabelStyle}
										itemStyle={tooltipItemStyle}
										cursor={{ fill: CHART_COLORS.cursor }}
									/>
									<Bar
										dataKey="count"
										name="Announcements"
										fill={CHART_COLORS.primary}
										radius={[4, 4, 0, 0]}
										maxBarSize={44}
									/>
								</BarChart>
							)}
						</ResponsiveContainer>
					</div>
				) : (
					<EmptyState
						title="No activity yet"
						description={
							view === "daily"
								? "No announcements were created in the last 30 days."
								: "No announcements were created in the last 6 months."
						}
						className="border-0 bg-transparent"
					/>
				)}
			</CardContent>
		</Card>
	);
}
