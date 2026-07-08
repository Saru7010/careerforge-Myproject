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
  Plus, Trash2, Edit3, Link2, Clock, ArrowRight
} from "lucide-react";

type StatusType = "WISHLIST" | "APPLIED" | "OA" | "INTERVIEW" | "OFFER" | "REJECTED";

interface JobApplication {
  id: number;
  companyName: string;
  roleTitle: string;
  status: StatusType;
  appliedOn: string | null;
  notes: string;
  nextStepDate: string | null;
  url: string;
  createdAt: string;
}

const COLUMNS: { label: string; value: StatusType; color: string }[] = [
  { label: "Wishlist", value: "WISHLIST", color: "border-t-slate-400 bg-slate-500/5" },
  { label: "Applied", value: "APPLIED", color: "border-t-sky-400 bg-sky-500/5" },
  { label: "Online Assessment", value: "OA", color: "border-t-purple-400 bg-purple-500/5" },
  { label: "Interviewing", value: "INTERVIEW", color: "border-t-amber-400 bg-amber-500/5" },
  { label: "Offers", value: "OFFER", color: "border-t-green-400 bg-green-500/5" },
  { label: "Rejected", value: "REJECTED", color: "border-t-rose-400 bg-rose-500/5" },
];

export default function JobApplicationsPage() {
  const qc = useQueryClient();
  const [editingJob, setEditingJob] = useState<Partial<JobApplication> | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Form inputs
  const [companyName, setCompanyName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [status, setStatus] = useState<StatusType>("APPLIED");
  const [appliedOn, setAppliedOn] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [nextStepDate, setNextStepDate] = useState("");
  const [url, setUrl] = useState("");

  const { data: jobs = [], isLoading } = useQuery<JobApplication[]>({
    queryKey: ["job-applications"],
    queryFn: async () => {
      const res = await api.get<{ data: JobApplication[] }>("/jobs");
      return res.data.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (newJob: Partial<JobApplication>) => {
      const res = await api.post<{ data: JobApplication }>("/jobs", newJob);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success("Application added successfully!");
      resetForm();
      qc.invalidateQueries({ queryKey: ["job-applications"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Failed to save application");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (job: Partial<JobApplication>) => {
      const res = await api.put<{ data: JobApplication }>(`/jobs/${job.id}`, job);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success("Application updated!");
      resetForm();
      qc.invalidateQueries({ queryKey: ["job-applications"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Failed to update application");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/jobs/${id}`);
    },
    onSuccess: () => {
      toast.success("Application deleted");
      qc.invalidateQueries({ queryKey: ["job-applications"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Failed to delete application");
    },
  });

  const resetForm = () => {
    setCompanyName("");
    setRoleTitle("");
    setStatus("APPLIED");
    setAppliedOn(new Date().toISOString().split("T")[0]);
    setNotes("");
    setNextStepDate("");
    setUrl("");
    setEditingJob(null);
    setShowForm(false);
  };

  const handleEdit = (job: JobApplication) => {
    setEditingJob(job);
    setCompanyName(job.companyName);
    setRoleTitle(job.roleTitle || "");
    setStatus(job.status);
    setAppliedOn(job.appliedOn || "");
    setNotes(job.notes || "");
    setNextStepDate(job.nextStepDate || "");
    setUrl(job.url || "");
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) {
      toast.error("Company name is required");
      return;
    }
    const payload = {
      companyName,
      roleTitle,
      status,
      appliedOn: appliedOn || null,
      notes,
      nextStepDate: nextStepDate || null,
      url,
    };
    if (editingJob?.id) {
      updateMutation.mutate({ id: editingJob.id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const moveStatus = (job: JobApplication, nextCol: StatusType) => {
    updateMutation.mutate({
      ...job,
      status: nextCol
    });
  };

  return (
    <PageHeader
      title="Job Applications"
      description="Track and manage job opportunities, OA updates, and interview schedules"
    >
      <div className="space-y-6">
        {/* Actions bar */}
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-semibold text-muted-foreground">Pipeline View</h2>
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Add Application
          </Button>
        </div>

        {/* Form Modal overlay */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-lg shadow-xl animate-in zoom-in-95 duration-200">
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  {editingJob ? "Edit Job Application" : "Track New Opportunity"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Company Name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Google"
                      required
                    />
                    <Input
                      label="Job Title / Role"
                      value={roleTitle}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      placeholder="e.g. Software Engineer Intern"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">Status</label>
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as StatusType)}
                        className="w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                      >
                        {COLUMNS.map(col => (
                          <option key={col.value} value={col.value}>{col.label}</option>
                        ))}
                      </select>
                    </div>
                    <Input
                      label="Date Applied"
                      value={appliedOn}
                      onChange={(e) => setAppliedOn(e.target.value)}
                      type="date"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Application URL"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://careers.google.com/..."
                      type="url"
                    />
                    <Input
                      label="Next Event Date (OA / Interview)"
                      value={nextStepDate}
                      onChange={(e) => setNextStepDate(e.target.value)}
                      type="date"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">Notes / Tasks</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Points to prepare, referral details, salary package, contact info..."
                      rows={3}
                      className="w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="ghost" onClick={resetForm}>Cancel</Button>
                    <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                      Save
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Kanban Board Columns Grid */}
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6 overflow-x-auto pb-4">
          {COLUMNS.map((col) => {
            const columnJobs = jobs.filter(j => j.status === col.value);

            return (
              <div key={col.value} className={`rounded-xl border-t-4 border border-border p-3 min-w-[200px] flex flex-col gap-3 min-h-[450px] ${col.color}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground uppercase tracking-wider">{col.label}</span>
                  <Badge variant="neutral" className="text-[10px]">{columnJobs.length}</Badge>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto max-h-[500px] pr-1">
                  {isLoading ? (
                    Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)
                  ) : columnJobs.length === 0 ? (
                    <div className="h-full flex items-center justify-center border border-dashed border-border/60 rounded-lg p-4 text-center">
                      <p className="text-[10px] text-muted-foreground">Empty column</p>
                    </div>
                  ) : (
                    columnJobs.map((job) => (
                      <div
                        key={job.id}
                        className="group relative rounded-lg border border-border bg-card p-3 shadow-sm hover:shadow transition-shadow flex flex-col gap-2"
                      >
                        <div className="space-y-0.5">
                          <h4 className="font-semibold text-xs text-foreground truncate">{job.companyName}</h4>
                          <p className="text-[11px] text-muted-foreground truncate">{job.roleTitle || "Unspecified Role"}</p>
                        </div>

                        {job.nextStepDate && (
                          <div className="flex items-center gap-1 text-[9px] font-medium text-amber-500 bg-amber-500/5 px-1.5 py-0.5 rounded-full w-fit">
                            <Clock className="h-2.5 w-2.5" />
                            <span>Next: {new Date(job.nextStepDate).toLocaleDateString()}</span>
                          </div>
                        )}

                        {job.notes && (
                          <p className="text-[10px] text-muted-foreground line-clamp-2 bg-muted/40 p-1.5 rounded">
                            {job.notes}
                          </p>
                        )}

                        <div className="flex items-center justify-between mt-1 pt-1 border-t border-border/40">
                          <div className="flex gap-1">
                            {job.url && (
                              <button
                                onClick={() => window.open(job.url, "_blank", "noopener,noreferrer")}
                                className="p-1 rounded hover:bg-muted text-muted-foreground"
                                title="Open job details link"
                              >
                                <Link2 className="h-3 w-3" />
                              </button>
                            )}
                            <button
                              onClick={() => handleEdit(job)}
                              className="p-1 rounded hover:bg-muted text-muted-foreground"
                              title="Edit application details"
                            >
                              <Edit3 className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => deleteMutation.mutate(job.id)}
                              className="p-1 rounded hover:bg-muted text-destructive"
                              title="Delete application"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>

                          {/* Quick Column shift Button */}
                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            {col.value !== "OFFER" && col.value !== "REJECTED" && (
                              <button
                                onClick={() => {
                                  const nextIdx = COLUMNS.findIndex(c => c.value === col.value) + 1;
                                  if (nextIdx < COLUMNS.length) moveStatus(job, COLUMNS[nextIdx].value);
                                }}
                                className="p-1 rounded hover:bg-primary/10 text-primary"
                                title="Move to next stage"
                              >
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PageHeader>
  );
}
