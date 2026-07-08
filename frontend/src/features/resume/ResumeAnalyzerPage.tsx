import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { PageHeader } from "@/components/feedback/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";
import {
  Upload, FileText, CheckCircle, AlertCircle, ChevronDown, ChevronUp, History
} from "lucide-react";

interface ResumeAnalysis {
  id: number;
  originalFileName: string;
  atsScore: number | null;
  suggestions: string[];
  parsedTextSnippet: string;
  uploadedAt: string;
}

function ScoreRing({ score }: { score: number }) {
  const radius = 52;
  const circ = 2 * Math.PI * radius;
  const dash = (score / 100) * circ;
  const color = score >= 70 ? "#22c55e" : score >= 45 ? "#f59e0b" : "#ef4444";

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="128" height="128" viewBox="0 0 128 128">
        <circle cx="64" cy="64" r={radius} fill="none" stroke="currentColor" strokeWidth="10"
          className="text-muted/30" />
        <circle cx="64" cy="64" r={radius} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeDashoffset={circ / 4}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
        <text x="64" y="62" textAnchor="middle" fontSize="24" fontWeight="bold"
          fill="currentColor" className="text-foreground">{score}</text>
        <text x="64" y="78" textAnchor="middle" fontSize="11"
          fill="currentColor" className="text-muted-foreground">/ 100</text>
      </svg>
      <Badge variant={score >= 70 ? "success" : score >= 45 ? "warning" : "danger"}>
        {score >= 70 ? "ATS Friendly" : score >= 45 ? "Needs Work" : "Low Score"}
      </Badge>
    </div>
  );
}

function UploadZone({ onFile, loading }: { onFile: (f: File) => void; loading: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type === "application/pdf") onFile(f);
    else toast.error("Please drop a PDF file");
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`
        relative flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-12 cursor-pointer transition-all
        ${dragging ? "border-primary bg-primary/5 scale-[1.01]" : "border-border hover:border-primary/50 hover:bg-muted/30"}
      `}
    >
      <input ref={inputRef} type="file" accept="application/pdf" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }} />
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        {loading
          ? <div className="h-7 w-7 animate-spin rounded-full border-3 border-primary border-t-transparent" />
          : <Upload className="h-7 w-7 text-primary" />}
      </div>
      <div className="text-center">
        <p className="font-semibold text-foreground">
          {loading ? "Analyzing your resume…" : "Drop your PDF here or click to upload"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">PDF only · Max 10 MB</p>
      </div>
    </div>
  );
}

function AnalysisResult({ data, collapsed, onToggle }: {
  data: ResumeAnalysis; collapsed: boolean; onToggle: () => void;
}) {
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="grid gap-4 md:grid-cols-2">
        {/* Score card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">ATS Compatibility Score</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            {data.atsScore != null
              ? <ScoreRing score={data.atsScore} />
              : <p className="text-sm text-muted-foreground">Score unavailable</p>}
            <p className="text-xs text-muted-foreground text-center">
              File: <span className="font-medium text-foreground">{data.originalFileName}</span>
            </p>
          </CardContent>
        </Card>

        {/* Suggestions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Improvement Suggestions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {data.suggestions.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  {i === 0 && data.suggestions.length === 1
                    ? <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                    : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />}
                  <span className="text-foreground">{s}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Parsed text snippet */}
      {data.parsedTextSnippet && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Extracted Text Preview</CardTitle>
              <Button variant="ghost" size="sm" onClick={onToggle}>
                {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
              </Button>
            </div>
          </CardHeader>
          {!collapsed && (
            <CardContent>
              <pre className="whitespace-pre-wrap text-xs text-muted-foreground bg-muted rounded-lg p-3 max-h-40 overflow-y-auto">
                {data.parsedTextSnippet}…
              </pre>
            </CardContent>
          )}
        </Card>
      )}
    </div>
  );
}

export default function ResumeAnalyzerPage() {
  const [latest, setLatest] = useState<ResumeAnalysis | null>(null);
  const [textCollapsed, setTextCollapsed] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const qc = useQueryClient();

  const { data: history = [], isLoading: histLoading } = useQuery<ResumeAnalysis[]>({
    queryKey: ["resume-history"],
    queryFn: async () => {
      const res = await api.get<{ data: ResumeAnalysis[] }>("/resume/history");
      return res.data.data || [];
    },
  });

  useEffect(() => {
    if (history && history.length > 0 && !latest) {
      setLatest(history[0]);
    }
  }, [history, latest]);

  const mutation = useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append("file", file);
      const res = await api.post<{ data: ResumeAnalysis }>("/resume/upload", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data.data;
    },
    onSuccess: (data) => {
      setLatest(data);
      toast.success("Resume analyzed successfully!");
      qc.invalidateQueries({ queryKey: ["resume-history"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Failed to analyze resume");
    },
  });

  return (
    <PageHeader title="Resume Analyzer" description="AI-powered ATS scoring and improvement suggestions">
      <div className="space-y-6">
        <UploadZone onFile={(f) => mutation.mutate(f)} loading={mutation.isPending} />

        {latest && (
          <AnalysisResult
            data={latest}
            collapsed={textCollapsed}
            onToggle={() => setTextCollapsed((c) => !c)}
          />
        )}

        {/* History */}
        <div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowHistory((v) => !v)}
            className="gap-2"
          >
            <History className="h-4 w-4" />
            {showHistory ? "Hide" : "Show"} Upload History
          </Button>

          {showHistory && (
            <div className="mt-3 space-y-2">
              {histLoading ? (
                Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)
              ) : history.length === 0 ? (
                <p className="text-sm text-muted-foreground">No previous uploads found.</p>
              ) : (
                history.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setLatest(item)}
                    className="flex w-full items-center gap-3 rounded-lg border border-border p-3 text-left hover:bg-muted transition-colors"
                  >
                    <FileText className="h-4 w-4 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.originalFileName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(item.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant={item.atsScore != null && item.atsScore >= 70 ? "success" : "warning"}>
                      {item.atsScore ?? "—"}/100
                    </Badge>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </PageHeader>
  );
}
