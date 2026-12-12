import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Plus, RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  getEmployeeDashboard,
  getHrDashboard,
} from "../services/dashboardService";
import type {
  EmployeeDashboard,
  HrDashboard,
} from "../types/dashboard";
import HrDashboardSkeleton from "../components/dashboard/HrDashboardSkeleton";
import HrDashboardView from "../components/dashboard/HrDashboardView";
import { getErrorMessage } from "../components/dashboard/helpers";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { EmptyState } from "../components/ui/empty-state";
import { ErrorState } from "../components/ui/error-state";
import { PageHeader } from "../components/ui/page-header";
import { Skeleton } from "../components/ui/skeleton";
import { StatCard } from "../components/ui/stat-card";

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

function isExpired(iso: string): boolean {
  const date = new Date(iso);

  return !Number.isNaN(date.getTime()) && date < new Date();
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isHR = user?.role === "HR";

  const [hrData, setHrData] = useState<HrDashboard | null>(null);
  const [employeeData, setEmployeeData] = useState<EmployeeDashboard | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      if (isHR) {
        setHrData(await getHrDashboard());
      } else {
        setEmployeeData(await getEmployeeDashboard());
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isHR]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const hasData = isHR ? hrData !== null : employeeData !== null;

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {isHR ? (
          <>
            <PageHeader
              title="HR Dashboard"
              description="Overview of announcements, acknowledgement progress and activity."
              actions={
                <>
                  <Button
                    variant="secondary"
                    onClick={() => void loadDashboard()}
                    loading={loading}
                  >
                    {!loading && (
                      <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
                    )}
                    {loading ? "Refreshing..." : "Refresh"}
                  </Button>

                  <Button asChild>
                    <Link to="/announcements/create">
                      <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                      New announcement
                    </Link>
                  </Button>
                </>
              }
            />

            {error && (
              <ErrorState
                title="Unable to load dashboard"
                description={error}
                onRetry={() => void loadDashboard()}
                className="mb-6"
              />
            )}

            {loading && !hasData && <HrDashboardSkeleton />}

            {hrData && <HrDashboardView data={hrData} />}
          </>
        ) : (
          <>
            <PageHeader
              title="Dashboard"
              description="Your announcements and policy acknowledgement overview."
            />

            {error && (
              <ErrorState
                title="Unable to load dashboard"
                description={error}
                onRetry={() => void loadDashboard()}
              />
            )}

            {loading && !hasData ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-32" />
                ))}
              </div>
            ) : null}

            {!isHR && employeeData ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 mb-8">
                  <StatCard
                    title="Active Announcements"
                    value={employeeData.totalActive}
                    description="Visible to you right now"
                  />
                  <StatCard
                    title="General Announcements"
                    value={employeeData.generalCount}
                    description="General updates for you"
                  />
                  <StatCard
                    title="Policy Announcements"
                    value={employeeData.policyCount}
                    description="Policies that need acknowledgement"
                  />
                  <StatCard
                    title="Acknowledged Policies"
                    value={employeeData.policiesAcknowledged}
                    description="Policies you have confirmed"
                  />
                  <StatCard
                    title="Pending Policies"
                    value={employeeData.policiesPending}
                    description="Waiting for your acknowledgement"
                  />
                  <StatCard
                    title="New This Week"
                    value={employeeData.newThisWeek}
                    description="Posted in the last 7 days"
                  />
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <Card className="p-5 sm:p-6 lg:col-span-1">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <h2 className="text-lg font-semibold text-text-primary">
                        Pending Policies
                      </h2>
                    </div>
                    {employeeData.pendingPolicies.length === 0 ? (
                      <EmptyState
                        title="You are all caught up"
                        description="No policies are waiting for your acknowledgement."
                        icon={<CheckCircle2 size={28} className="text-success-text" aria-hidden="true" />}
                        className="p-0"
                      />
                    ) : (
                      <ul className="divide-y divide-border">
                        {employeeData.pendingPolicies.map((item) => (
                          <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                            <Link
                              to={`/announcements/${item.id}`}
                              className="block"
                            >
                              <h3 className="text-sm font-semibold text-text-primary truncate">
                                {item.title}
                              </h3>
                              {item.preview && (
                                <p className="mt-1 line-clamp-2 text-sm leading-6 text-text-secondary">
                                  {item.preview}
                                </p>
                              )}
                              <p className="mt-1 text-xs text-text-muted">
                                {isExpired(item.expiresAt)
                                  ? "Expired"
                                  : `Expires ${formatDate(item.expiresAt)}`}
                              </p>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>

                  <Card className="p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <h2 className="text-lg font-semibold text-text-primary">
                        Recent Announcements
                      </h2>
                    </div>
                    {employeeData.recentAnnouncements.length === 0 ? (
                      <EmptyState
                        title="No announcements yet"
                        description="There are no announcements for you yet."
                        className="p-0"
                      />
                    ) : (
                      <ul className="divide-y divide-border">
                        {employeeData.recentAnnouncements.map((item) => (
                          <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                            <Link
                              to={`/announcements/${item.id}`}
                              className="block"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <h3 className="text-sm font-semibold text-text-primary truncate">
                                  {item.title}
                                </h3>
                                <Badge
                                  variant={item.type === "POLICY" ? "policy" : "general"}
                                  className="shrink-0"
                                >
                                  {item.type}
                                </Badge>
                              </div>
                              {item.preview && (
                                <p className="mt-1 line-clamp-2 text-sm leading-6 text-text-secondary">
                                  {item.preview}
                                </p>
                              )}
                              <p className="mt-1 text-xs text-text-muted">
                                Posted {formatDate(item.createdAt)}
                              </p>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>
                </div>
              </>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
