import type { ElementType } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileText, Code2, Briefcase, Calendar, TrendingUp, ArrowUpRight } from "lucide-react";
import { api } from "@/lib/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/features/auth/hooks/useAuth";

interface DashboardSummary {
  resumeScore: number | null;
  problemsSolved: number;
  applicationsInProgress: number;
  interviewsThisWeek: number;
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  badge,
  to,
}: {
  title: string;
  value: string | number;
  icon: ElementType;
  description: string;
  badge?: { label: string; variant: "success" | "warning" | "neutral" | "primary" };
  to?: string;
}) {
  return (
    <Card className="group relative overflow-hidden transition-shadow hover:shadow-md">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex h-9 w-9 items-center justify-center rounded-control bg-primary/10">
            <Icon className="h-4 w-4 text-primary" />
          </div>
          {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
        </div>
        <CardTitle className="text-sm font-medium text-muted-foreground mt-3">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between">
          <span className="text-3xl font-bold tabular-nums text-foreground">{value}</span>
          {to && (
            <Button
              variant="ghost"
              size="icon"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => (window.location.href = to)}
              aria-label={`Go to ${title}`}
            >
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          )}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function StatCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <Skeleton className="h-9 w-9 rounded-control" />
        <Skeleton className="h-3 w-24 mt-3" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-2.5 w-32 mt-2" />
      </CardContent>
    </Card>
  );
}

export default function DashboardHome() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useQuery<DashboardSummary>({
    queryKey: ["dashboard-summary"],
    queryFn: async () => {
      const res = await api.get<{ data: DashboardSummary }>("/dashboard/summary");
      return res.data.data;
    },
    staleTime: 30_000,
  });

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-foreground">
          {greeting}, {user?.fullName?.split(" ")[0] ?? "there"} 👋
        </h1>
        <p className="text-sm text-muted-foreground">
          Here&apos;s your placement prep snapshot for today.
        </p>
      </div>

      {/* Stat cards */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
      ) : isError ? (
        <div className="rounded-card border border-destructive/30 bg-destructive/5 p-6 text-center space-y-3">
          <p className="text-sm text-destructive font-medium">Failed to load dashboard data</p>
          <Button id="dashboard-retry-btn" variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Resume Score"
            value={data?.resumeScore != null ? `${data.resumeScore}%` : "—"}
            icon={FileText}
            description="ATS compatibility score"
            badge={data?.resumeScore != null ? { label: "Analyzed", variant: "success" } : { label: "Not uploaded", variant: "neutral" }}
            to="/resume"
          />
          <StatCard
            title="Problems Solved"
            value={data?.problemsSolved ?? 0}
            icon={Code2}
            description="Total across all platforms"
            to="/coding"
          />
          <StatCard
            title="Active Applications"
            value={data?.applicationsInProgress ?? 0}
            icon={Briefcase}
            description="In-progress job applications"
            to="/jobs"
          />
          <StatCard
            title="Interviews This Week"
            value={data?.interviewsThisWeek ?? 0}
            icon={Calendar}
            description="Scheduled for this week"
            badge={
              (data?.interviewsThisWeek ?? 0) > 0
                ? { label: "Upcoming", variant: "warning" }
                : undefined
            }
          />
        </div>
      )}

      {/* Quick actions */}
      <div className="rounded-card border border-border bg-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Quick Actions</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Upload Resume", icon: FileText, to: "/resume", desc: "Get ATS score" },
            { label: "Log Practice", icon: Code2, to: "/coding", desc: "Track today's problems" },
            { label: "Add Application", icon: Briefcase, to: "/jobs", desc: "Track a new role" },
            { label: "Ask AI Coach", icon: Calendar, to: "/ai-coach", desc: "Get personalized advice" },
          ].map(({ label, icon: Icon, to, desc }) => (
            <button
              key={to}
              id={`quick-action-${to.replace("/", "")}`}
              onClick={() => (window.location.href = to)}
              className="flex items-center gap-3 rounded-control border border-border p-3 text-left hover:bg-muted transition-colors group"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
