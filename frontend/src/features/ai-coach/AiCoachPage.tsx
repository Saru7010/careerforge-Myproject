import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { PageHeader } from "@/components/feedback/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  Sparkles, FileText, HelpCircle, Compass, MessageSquare, Send, RefreshCw, Copy
} from "lucide-react";
import ReactMarkdown from "react-markdown";

type AdviceType = "RESUME_ADVICE" | "INTERVIEW_QUESTIONS" | "CAREER_GUIDANCE" | "GENERAL";

interface CoachResponse {
  advice: string;
  adviceType: string;
}

const CATEGORIES: { label: string; value: AdviceType; icon: any; desc: string; placeholder: string; samples: string[] }[] = [
  {
    label: "Resume Advice",
    value: "RESUME_ADVICE",
    icon: FileText,
    desc: "Get ATS tips, structure feedback, and action verb suggestions",
    placeholder: "Paste a section of your resume or describe your profile (e.g. projects, tech stack) to get improvements...",
    samples: [
      "How can I describe my full-stack MERN project to sound more impactful?",
      "Suggest keywords for a React developer resume.",
      "How should I structure my achievements section?"
    ]
  },
  {
    label: "Interview Prep",
    value: "INTERVIEW_QUESTIONS",
    icon: HelpCircle,
    desc: "Generate custom coding & behavioral practice questions",
    placeholder: "Specify a job role, level, or company (e.g. SDE-1 at Amazon, Java developer)...",
    samples: [
      "Give me practice DSA and system design questions for Google SDE-1.",
      "What are common Java Spring Boot interview questions?",
      "Help me prepare a STAR story for 'Tell me about a time you resolved a conflict'."
    ]
  },
  {
    label: "Career Roadmaps",
    value: "CAREER_GUIDANCE",
    icon: Compass,
    desc: "Placement strategy, target companies, and skill roadmaps",
    placeholder: "Describe your current year, college branch, skills, and goals...",
    samples: [
      "I am in 3rd year CS and know basic Java. What should my roadmap be for next 6 months?",
      "Which backend engineering topics should I focus on for top product companies?",
      "Should I prioritize solving DSA problems or building web projects?"
    ]
  },
  {
    label: "General Chat",
    value: "GENERAL",
    icon: MessageSquare,
    desc: "Ask any questions about recruitment, networking, or job search",
    placeholder: "Type your career question here...",
    samples: [
      "What are the best platforms to apply for off-campus opportunities?",
      "How do I reach out to recruiters on LinkedIn for referrals?",
      "What should I do if my OA selection rate is low?"
    ]
  }
];

export default function AiCoachPage() {
  const [selectedType, setSelectedType] = useState<AdviceType>("RESUME_ADVICE");
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState<CoachResponse | null>(null);

  const activeCategory = CATEGORIES.find(c => c.value === selectedType)!;

  const mutation = useMutation({
    mutationFn: async (payload: { type: AdviceType; prompt: string }) => {
      const res = await api.post<{ data: CoachResponse }>("/ai-coach/ask", payload);
      return res.data.data;
    },
    onSuccess: (data) => {
      setResponse(data);
      toast.success("Response generated!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Failed to contact AI Coach");
    }
  });

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!prompt.trim()) {
      toast.error("Please enter a prompt or query");
      return;
    }
    mutation.mutate({ type: selectedType, prompt });
  };

  const handleSampleClick = (sample: string) => {
    setPrompt(sample);
  };

  const handleCopy = () => {
    if (response?.advice) {
      navigator.clipboard.writeText(response.advice);
      toast.success("Copied to clipboard!");
    }
  };

  return (
    <PageHeader
      title="AI Career Coach"
      description="Interactive placement preparation advice, interview generation, and resume mentoring powered by AI"
    >
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Left Control Panel */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-primary" /> Advice Category
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = selectedType === cat.value;
                return (
                  <button
                    key={cat.value}
                    onClick={() => {
                      setSelectedType(cat.value);
                      setResponse(null);
                      setPrompt("");
                    }}
                    className={`
                      flex items-start gap-3 rounded-lg border p-3 text-left transition-all
                      ${isSelected
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "border-border hover:bg-muted/40 text-muted-foreground hover:text-foreground"
                      }
                    `}
                  >
                    <div className={`mt-0.5 rounded p-1.5 ${isSelected ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className={`text-xs font-bold ${isSelected ? "text-foreground" : "text-muted-foreground"}`}>{cat.label}</h4>
                      <p className="text-[10px] leading-relaxed text-muted-foreground mt-0.5">{cat.desc}</p>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* Prompt input card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Your Query</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSend} className="space-y-3">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={activeCategory.placeholder}
                  rows={4}
                  className="w-full rounded-control border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
                />

                <div className="flex justify-between items-center">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-[10px]"
                    onClick={() => setPrompt("")}
                  >
                    Clear
                  </Button>
                  <Button type="submit" size="sm" className="gap-1.5" disabled={mutation.isPending}>
                    {mutation.isPending ? (
                      <>
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Thinking...
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" /> Ask Coach
                      </>
                    )}
                  </Button>
                </div>
              </form>

              {/* Sample prompts */}
              <div className="mt-4 pt-3 border-t border-border/60">
                <h5 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Example questions</h5>
                <div className="flex flex-col gap-1.5">
                  {activeCategory.samples.map((sample, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSampleClick(sample)}
                      className="text-[11px] text-left text-muted-foreground hover:text-primary transition-colors hover:underline line-clamp-1"
                    >
                      💡 {sample}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Output Panel */}
        <div className="lg:col-span-3">
          <Card className="h-full flex flex-col min-h-[500px]">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded bg-primary/10">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                </div>
                <CardTitle className="text-sm font-semibold">AI Assistant Response</CardTitle>
              </div>
              {response && (
                <div className="flex gap-1.5">
                  <Button variant="outline" size="sm" className="h-8 gap-1 text-[11px]" onClick={handleCopy}>
                    <Copy className="h-3 w-3" /> Copy
                  </Button>
                  <Button variant="outline" size="sm" className="h-8 gap-1 text-[11px]" onClick={() => handleSend()}>
                    <RefreshCw className="h-3 w-3" /> Regenerate
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-5">
              {mutation.isPending ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-12" />
                  </div>
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-[90%]" />
                  <Skeleton className="h-6 w-[80%]" />
                  <div className="space-y-2 pt-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-[60%]" />
                  </div>
                </div>
              ) : response ? (
                <div className="prose prose-sm dark:prose-invert max-w-none text-foreground text-xs leading-relaxed space-y-4">
                  <ReactMarkdown
                    components={{
                      h2: ({ ...props }) => <h2 className="text-sm font-bold text-foreground mt-4 mb-2 border-b pb-1" {...props} />,
                      h3: ({ ...props }) => <h3 className="text-xs font-bold text-foreground mt-3 mb-1" {...props} />,
                      ul: ({ ...props }) => <ul className="list-disc pl-5 space-y-1 my-2" {...props} />,
                      ol: ({ ...props }) => <ol className="list-decimal pl-5 space-y-1 my-2" {...props} />,
                      li: ({ ...props }) => <li className="text-muted-foreground" {...props} />,
                      code: ({ ...props }) => <code className="bg-muted px-1.5 py-0.5 rounded text-[11px] font-mono text-primary" {...props} />,
                      pre: ({ ...props }) => <pre className="bg-muted p-3 rounded-lg overflow-x-auto my-3 font-mono text-[10px] leading-normal" {...props} />,
                      p: ({ ...props }) => <p className="text-muted-foreground my-2" {...props} />,
                      strong: ({ ...props }) => <strong className="font-semibold text-foreground" {...props} />
                    }}
                  >
                    {response.advice}
                  </ReactMarkdown>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 text-muted-foreground space-y-2">
                  <Sparkles className="h-8 w-8 text-muted/40 animate-pulse" />
                  <p className="text-xs font-semibold">Ready to assist your preparation</p>
                  <p className="text-[11px]">Select a category, type your query, and let the AI Coach analyze it.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageHeader>
  );
}
