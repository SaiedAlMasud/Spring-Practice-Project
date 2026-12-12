import { Card } from "../ui/card";
import { Skeleton } from "../ui/skeleton";

const KPI_COUNT = 8;
const ROW_WIDTHS = ["w-full", "w-11/12", "w-full", "w-9/12", "w-10/12"];

export default function HrDashboardSkeleton() {
	return (
		<div className="space-y-6" aria-busy="true" aria-live="polite">
			<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
				{Array.from({ length: KPI_COUNT }).map((_, index) => (
					<Skeleton key={index} className="h-28" />
				))}
			</div>

			<Card className="p-6">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div className="min-w-0">
						<Skeleton className="h-6 w-28" />
						<Skeleton className="mt-2 h-4 w-64 max-w-full" />
					</div>
					<Skeleton className="h-10 w-40 rounded-md" />
				</div>
				<Skeleton className="mt-6 h-64 w-full sm:h-72" />
			</Card>

			<div className="grid gap-6 lg:grid-cols-3">
				<Card className="p-6 lg:col-span-1">
					<Skeleton className="h-6 w-48 max-w-full" />
					<Skeleton className="mt-2 h-4 w-56 max-w-full" />
					<div className="mt-6 space-y-5">
						{ROW_WIDTHS.map((width, index) => (
							<div key={index}>
								<div className="flex items-center justify-between gap-3">
									<Skeleton className={`h-4 ${width}`} />
									<Skeleton className="h-4 w-10 shrink-0" />
								</div>
								<Skeleton className="mt-2 h-2 w-full" />
								<Skeleton className="mt-2 h-3 w-32" />
							</div>
						))}
					</div>
				</Card>

				<Card className="p-6 lg:col-span-2">
					<Skeleton className="h-6 w-52 max-w-full" />
					<Skeleton className="mt-2 h-4 w-64 max-w-full" />
					<div className="mt-6 space-y-4">
						{Array.from({ length: 5 }).map((_, index) => (
							<Skeleton key={index} className="h-11 w-full" />
						))}
					</div>
				</Card>
			</div>
		</div>
	);
}
