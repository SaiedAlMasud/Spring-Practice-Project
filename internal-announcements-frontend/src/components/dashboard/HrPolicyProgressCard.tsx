import { Link } from "react-router-dom";

import type { HrDashboard } from "../../types/dashboard";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "../ui/card";
import { EmptyState } from "../ui/empty-state";
import { ProgressBar } from "../ui/progress-bar";

interface HrPolicyProgressCardProps {
	policies: HrDashboard["policyProgress"];
}

export default function HrPolicyProgressCard({
	policies,
}: HrPolicyProgressCardProps) {
	return (
		<Card className="flex h-full flex-col">
			<CardHeader className="pb-0">
				<CardTitle className="text-lg">
					Policy acknowledgement progress
				</CardTitle>
				<p className="text-sm text-text-secondary">
					How many employees have acknowledged each active policy.
				</p>
			</CardHeader>

			<CardContent className="p-6">
				{policies.length === 0 ? (
					<EmptyState
						title="No active policies"
						description="Policies appear here once employees need to acknowledge them."
						className="border-0 bg-transparent p-0"
					/>
				) : (
					<ul className="-mx-3 divide-y divide-border">
						{policies.map((policy) => {
							const percentage = Math.min(
								100,
								Math.max(0, Math.round(policy.completionPercentage)),
							);

							return (
								<li key={policy.announcementId}>
									<Link
										to={`/announcements/${policy.announcementId}/acknowledgement-tracking`}
										className="block rounded-default px-3 py-4 transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
									>
										<div className="flex items-baseline justify-between gap-3">
											<p className="min-w-0 truncate text-sm font-medium text-text-primary">
												{policy.title}
											</p>
											<span className="shrink-0 text-sm font-semibold text-text-primary">
												{percentage}%
											</span>
										</div>

										<ProgressBar
											value={percentage}
											className="mt-2 h-2"
											aria-label={`${policy.title} acknowledgement progress`}
										/>

										<p className="mt-1.5 text-xs text-text-muted">
											{policy.acknowledgedCount} of {policy.totalEmployees}{" "}
											acknowledged
										</p>
									</Link>
								</li>
							);
						})}
					</ul>
				)}
			</CardContent>
		</Card>
	);
}
