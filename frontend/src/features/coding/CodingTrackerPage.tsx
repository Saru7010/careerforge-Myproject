import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { PageHeader } from "@/components/feedback/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  Plus, Calendar, Trash2, ExternalLink, Award, Sparkles, TrendingUp
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from "recharts";

interface CodingProblem {
  id: number;
  title: string;
  platform: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  url: string;
  notes: string;
  solvedAt: string;
  createdAt: string;
}

interface DailyCount {
  date: string;
  count: number;
}

interface CodingStats {
  totalSolved: number;
  solvedToday: number;
  solvedThisWeek: number;
  byDifficulty: Record<string, number>;
  last7Days: DailyCount[];
}

export default function CodingTrackerPage() {
  const qc = useQueryClient();
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState("LeetCode");
  const [difficulty, setDifficulty] = useState<"EASY" | "MEDIUM" | "HARD">("MEDIUM");
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [solvedAt, setSolvedAt] = useState(new Date().toISOString().split("T")[0]);

  // Queries
  const { data: problems = [], isLoading: listLoading } = useQuery<CodingProblem[]>({
    queryKey: ["coding-problems"],
    queryFn: async () => {
      const res = await api.get<{ data: CodingProblem[] }>("/coding/problems");
      return res.data.data;
    },
  });

  const { data: stats, isLoading: statsLoading } = useQuery<CodingStats>({
    queryKey: ["coding-stats"],
    queryFn: async () => {
      const res = await api.get<{ data: CodingStats }>("/coding/stats");
      return res.data.data;
    },
  });

  // Mutations
  const addMutation = useMutation({
    mutationFn: async (newProblem: Partial<CodingProblem>) => {
      const res = await api.post<{ data: CodingProblem }>("/coding/problems", newProblem);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success("Problem logged successfully!");
      setShowAddForm(false);
      // Reset form
      setTitle("");
      setPlatform("LeetCode");
      setDifficulty("MEDIUM");
      setUrl("");
      setNotes("");
      setSolvedAt(new Date().toISOString().split("T")[0]);
      // Refetch
      qc.invalidateQueries({ queryKey: ["coding-problems"] });
      qc.invalidateQueries({ queryKey: ["coding-stats"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Failed to log problem");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/coding/problems/${id}`);
    },
    onSuccess: () => {
      toast.success("Log entry deleted");
      qc.invalidateQueries({ queryKey: ["coding-problems"] });
      qc.invalidateQueries({ queryKey: ["coding-stats"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Failed to delete log");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter a problem title");
      return;
    }
    addMutation.mutate({ title, platform, difficulty, url, notes, solvedAt });
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case "EASY": return "success";
      case "MEDIUM": return "warning";
      case "HARD": return "danger";
      default: return "neutral";
    }
  };

  // Format dates for chart
  const chartData = stats?.last7Days.map(d => {
    const formattedDate = new Date(d.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    return {
      name: formattedDate,
      Problems: d.count
    };
  }) ?? [];

  return (
    <PageHeader
      title="Coding Tracker"
      description="Log practice problems, analyze performance stats, and track your daily coding output"
    >
      <div className="space-y-6">
        {/* Top summary stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Solved</CardTitle>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold">{stats?.totalSolved ?? 0}</span>
                  <Award className="h-5 w-5 text-yellow-500" />
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">Across all platforms</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Solved Today</CardTitle>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold">{stats?.solvedToday ?? 0}</span>
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">Keep the streak going!</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Solved This Week</CardTitle>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold">{stats?.solvedThisWeek ?? 0}</span>
                  <TrendingUp className="h-5 w-5 text-green-500" />
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">Past 7 days activity</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Main Action area & Chart */}
          <div className="md:col-span-2 space-y-6">
            {/* Chart Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">Coding Activity (Last 7 Days)</CardTitle>
              </CardHeader>
              <CardContent className="h-[280px]">
                {statsLoading ? (
                  <Skeleton className="w-full h-full" />
                ) : chartData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                    No coding activity recorded recently.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-muted/40" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          borderColor: 'hsl(var(--border))',
                          borderRadius: '8px',
                          color: 'hsl(var(--foreground))'
                        }}
                      />
                      <Bar dataKey="Problems" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Solved Problems List */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Practice Log</CardTitle>
                <Button size="sm" onClick={() => setShowAddForm(!showAddForm)} className="gap-2">
                  <Plus className="h-4 w-4" /> Log Problem
                </Button>
              </CardHeader>
              <CardContent>
                {listLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}
                  </div>
                ) : problems.length === 0 ? (
                  <div className="text-center py-8 text-sm text-muted-foreground">
                    No problems logged yet. Get started by clicking "Log Problem"!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {problems.map((problem) => (
                      <div
                        key={problem.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between rounded-lg border border-border p-3 hover:bg-muted/30 transition-colors gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm text-foreground">{problem.title}</span>
                            <Badge variant="neutral">{problem.platform}</Badge>
                            <Badge variant={getDifficultyColor(problem.difficulty)}>{problem.difficulty}</Badge>
                          </div>
                          {problem.notes && (
                            <p className="text-xs text-muted-foreground line-clamp-1">{problem.notes}</p>
                          )}
                          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {new Date(problem.solvedAt).toLocaleDateString()}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {problem.url && (
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => window.open(problem.url, "_blank", "noopener,noreferrer")}
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => deleteMutation.mutate(problem.id)}
                            disabled={deleteMutation.isPending}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Form Side-panel */}
          <div className={`${showAddForm ? "block" : "hidden md:block"} space-y-6`}>
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Log a Solved Problem</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="Problem Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Two Sum"
                    required
                  />

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">Platform</label>
                    <select
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value)}
                      className="w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    >
                      {["LeetCode", "HackerRank", "Codeforces", "GFG", "InterviewBit", "Other"].map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">Difficulty</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["EASY", "MEDIUM", "HARD"] as const).map(d => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDifficulty(d)}
                          className={`
                            rounded-control border py-1.5 text-xs font-medium transition-colors
                            ${difficulty === d
                              ? d === "EASY" ? "bg-green-500/10 border-green-500 text-green-500"
                                : d === "MEDIUM" ? "bg-yellow-500/10 border-yellow-500 text-yellow-500"
                                : "bg-red-500/10 border-red-500 text-red-500"
                              : "border-border hover:bg-muted text-muted-foreground"
                            }
                          `}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Input
                    label="Problem URL (Optional)"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://leetcode.com/problems/..."
                    type="url"
                  />

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">Notes / Key Takeaways</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Write code patterns, key insights, or complexity details..."
                      rows={3}
                      className="w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
                    />
                  </div>

                  <Input
                    label="Date Solved"
                    value={solvedAt}
                    onChange={(e) => setSolvedAt(e.target.value)}
                    type="date"
                    required
                  />

                  <Button type="submit" className="w-full" disabled={addMutation.isPending}>
                    {addMutation.isPending ? "Logging..." : "Log Problem"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageHeader>
  );
}
