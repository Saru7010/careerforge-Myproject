import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FileText, Code2, Briefcase, Sparkles,
  Moon, Sun, Layers, ArrowRight, ChevronRight,
  CheckCircle2, Star, Menu, X, Github, Twitter, Linkedin
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useTheme } from "@/context/ThemeContext";

/* ───── Small helpers ───── */
function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(" ");
}

/* ───── Nav ───── */
function LandingNav({ mobileOpen, setMobileOpen }: { mobileOpen: boolean; setMobileOpen: (v: boolean) => void }) {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-200",
        scrolled
          ? "border-b border-border bg-background/90 backdrop-blur-md shadow-sm"
          : "bg-transparent"
      )}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5" id="landing-logo">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Layers className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-foreground">CareerForge <span className="text-primary">AI</span></span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          {["Features", "How it works", "Pricing"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {item}
            </a>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          <button
            id="landing-theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-control text-muted-foreground hover:bg-muted transition-colors"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link to="/login">
            <Button id="landing-login-btn" variant="ghost" size="sm">Log in</Button>
          </Link>
          <Link to="/register">
            <Button id="landing-register-btn" size="sm">Get started free</Button>
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          id="landing-mobile-menu-btn"
          className="md:hidden p-2 rounded-control text-muted-foreground hover:bg-muted transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-6 py-4 space-y-3">
          {["Features", "How it works", "Pricing"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
              onClick={() => setMobileOpen(false)}
              className="block text-sm text-muted-foreground hover:text-foreground py-1"
            >
              {item}
            </a>
          ))}
          <div className="flex flex-col gap-2 pt-2 border-t border-border">
            <Link to="/login" onClick={() => setMobileOpen(false)}>
              <Button variant="outline" className="w-full" id="landing-mobile-login-btn">Log in</Button>
            </Link>
            <Link to="/register" onClick={() => setMobileOpen(false)}>
              <Button className="w-full" id="landing-mobile-register-btn">Get started free</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

/* ───── Hero ───── */
function Hero() {
  return (
    <section className="relative pt-32 pb-20 px-6 overflow-hidden">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[600px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-20 right-10 h-72 w-72 rounded-full bg-violet-500/5 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2">
              <Badge variant="primary" className="px-3 py-1 text-xs rounded-full">
                <Star className="h-3 w-3 mr-1 fill-current" />
                AI-Powered for 2024 Placements
              </Badge>
            </div>

            <div className="space-y-4">
              <h1 className="text-5xl lg:text-6xl font-black tracking-tight text-foreground leading-[1.05]">
                Your AI-powered
                <br />
                <span className="bg-gradient-to-r from-primary via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
                  career operating
                </span>
                <br />
                system
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
                Track resume quality, coding practice, and job applications. Get AI-guided next steps for campus placements — all in one place.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/register">
                <Button id="hero-get-started-btn" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Start for free
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button id="hero-learn-more-btn" variant="outline" size="lg">
                  See how it works
                </Button>
              </a>
            </div>

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {["No credit card", "Free to start", "Set up in 2 minutes"].map((item) => (
                <div key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* Dashboard preview */}
          <div className="relative hidden lg:block">
            <div className="relative rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
              <div className="flex items-center gap-1.5 bg-muted/50 px-4 py-3 border-b border-border">
                {["bg-red-400", "bg-amber-400", "bg-green-400"].map((c) => (
                  <div key={c} className={`h-2.5 w-2.5 rounded-full ${c}`} />
                ))}
                <div className="ml-2 flex-1 bg-background rounded-control h-5 text-center text-xs text-muted-foreground flex items-center justify-center">
                  app.careerforge.ai/dashboard
                </div>
              </div>
              {/* Mock dashboard */}
              <div className="p-5 space-y-4 bg-background">
                <div className="text-base font-semibold text-foreground">Good morning, Arjun 👋</div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Resume Score", val: "82%", color: "text-green-500" },
                    { label: "Problems Solved", val: "347", color: "text-primary" },
                    { label: "Active Apps", val: "12", color: "text-amber-500" },
                    { label: "Interviews", val: "3", color: "text-violet-500" },
                  ].map(({ label, val, color }) => (
                    <div key={label} className="rounded-control border border-border bg-card p-3">
                      <div className="text-xs text-muted-foreground">{label}</div>
                      <div className={`text-xl font-bold tabular-nums ${color}`}>{val}</div>
                    </div>
                  ))}
                </div>
                <div className="rounded-control border border-border bg-card p-3 space-y-2">
                  <div className="text-xs font-medium text-foreground">Today&apos;s focus</div>
                  {["Solve 2 DP problems", "Apply to Flipkart SDE-1", "Update resume skills section"].map((t, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      {t}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating badge */}
            <div className="absolute -bottom-4 -left-4 rounded-card border border-border bg-card shadow-lg px-4 py-3">
              <div className="flex items-center gap-2 text-sm">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                  <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <div className="font-semibold text-foreground text-xs">Offer Received!</div>
                  <div className="text-muted-foreground text-xs">Microsoft · SDE-1</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───── Trust bar ───── */
function TrustBar() {
  const colleges = ["IIT Bombay", "IIT Delhi", "NIT Trichy", "BITS Pilani", "IIT Madras", "VIT Vellore", "IIIT Hyderabad"];
  return (
    <section className="py-10 border-y border-border bg-muted/30">
      <div className="mx-auto max-w-7xl px-6">
        <p className="text-center text-xs font-medium text-muted-foreground uppercase tracking-widest mb-6">
          Trusted by students at top engineering colleges
        </p>
        <div className="flex flex-wrap justify-center gap-6 md:gap-10">
          {colleges.map((college) => (
            <div key={college} className="flex items-center gap-2 text-sm font-semibold text-muted-foreground/60 hover:text-muted-foreground transition-colors">
              <div className="h-5 w-5 rounded bg-muted" />
              {college}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───── Feature grid ───── */
const features = [
  {
    icon: FileText,
    title: "Resume Intelligence",
    description: "Get an ATS compatibility score, keyword gap analysis, and section-by-section feedback tailored for top tech companies.",
    badge: "AI-Powered",
    to: "/resume",
    gradient: "from-blue-500/10 to-indigo-500/5",
  },
  {
    icon: Code2,
    title: "Coding Progress Tracker",
    description: "Sync your LeetCode, Codeforces, and HackerRank accounts. Track problems solved, streaks, and topic-wise readiness.",
    badge: "Multi-platform",
    to: "/coding",
    gradient: "from-violet-500/10 to-purple-500/5",
  },
  {
    icon: Briefcase,
    title: "Job Application Pipeline",
    description: "Kanban-style board for all your applications. Applied → OA → Interview → Offer — with deadlines, notes, and recruiter contacts.",
    badge: "Organized",
    to: "/jobs",
    gradient: "from-amber-500/10 to-orange-500/5",
  },
  {
    icon: Sparkles,
    title: "AI Career Coach",
    description: "Personalized AI guidance on which companies to target, what to study next, and how to improve your profile — updated daily.",
    badge: "Coming soon",
    to: "/ai-coach",
    gradient: "from-pink-500/10 to-rose-500/5",
  },
];

function FeatureGrid() {
  return (
    <section id="features" className="py-24 px-6">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-16 space-y-3">
          <Badge variant="primary" className="rounded-full px-3 py-1 text-xs">Everything you need</Badge>
          <h2 className="text-4xl font-black text-foreground">One platform. Full placement prep.</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Stop juggling five different tools. CareerForge AI brings your entire placement prep into one intelligent workspace.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {features.map(({ icon: Icon, title, description, badge, to, gradient }) => (
            <Link
              key={to}
              to={to}
              id={`feature-card-${to.replace("/", "")}`}
              className="group relative rounded-2xl border border-border bg-card p-7 hover:shadow-lg hover:border-primary/30 transition-all duration-200 overflow-hidden block"
            >
              <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
              <div className="relative">
                <div className="flex items-start justify-between mb-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <Badge variant="neutral" className="text-xs">{badge}</Badge>
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">{description}</p>
                <div className="flex items-center gap-1 text-xs font-medium text-primary">
                  Learn more <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───── How it works ───── */
const steps = [
  {
    step: "01",
    title: "Connect your profile",
    description: "Sign up and link your coding platform accounts, upload your resume, and tell us about your target companies and roles.",
  },
  {
    step: "02",
    title: "Track everything in one place",
    description: "See your resume score, coding progress, and active job applications side by side — no more spreadsheets or scattered notes.",
  },
  {
    step: "03",
    title: "Get AI-guided next actions",
    description: "Our AI analyzes your profile daily and surfaces the highest-impact action you can take right now to improve your placement chances.",
  },
];

function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-6 bg-muted/30 border-y border-border">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-16 space-y-3">
          <Badge variant="primary" className="rounded-full px-3 py-1 text-xs">Simple by design</Badge>
          <h2 className="text-4xl font-black text-foreground">Get placement-ready in 3 steps</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map(({ step, title, description }, i) => (
            <div key={step} className="relative">
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-[calc(50%+2rem)] right-[-50%] h-px border-t border-dashed border-border" />
              )}
              <div className="flex flex-col items-center text-center gap-4">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white font-black text-lg shadow-lg shadow-primary/20">
                  {step}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───── CTA Banner ───── */
function CtaBanner() {
  return (
    <section className="py-24 px-6">
      <div className="mx-auto max-w-4xl">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-violet-600 p-12 text-center text-white shadow-2xl">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute top-0 left-1/4 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
            <div className="absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
          </div>
          <div className="relative space-y-6">
            <h2 className="text-4xl font-black leading-tight">
              Start preparing smarter today
            </h2>
            <p className="text-white/80 max-w-xl mx-auto">
              Join thousands of engineering students who are using CareerForge AI to land their dream jobs at top tech companies.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link to="/register">
                <Button
                  id="cta-banner-register-btn"
                  className="bg-white text-primary hover:bg-white/90 font-bold"
                  size="lg"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Create free account
                </Button>
              </Link>
              <Link to="/login">
                <Button
                  id="cta-banner-login-btn"
                  variant="ghost"
                  size="lg"
                  className="text-white hover:bg-white/10"
                >
                  Already have an account?
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───── Footer ───── */
function Footer() {
  return (
    <footer className="border-t border-border bg-background px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
                <Layers className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="font-bold text-foreground">CareerForge AI</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              An AI-powered career operating system for college students preparing for campus placements.
            </p>
            <div className="flex gap-3">
              {[Github, Twitter, Linkedin].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="flex h-8 w-8 items-center justify-center rounded-control border border-border text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-colors"
                >
                  <Icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          {[
            { title: "Product", links: ["Features", "How it works", "Pricing", "Changelog"] },
            { title: "Company", links: ["About", "Blog", "Careers", "Contact"] },
          ].map(({ title, links }) => (
            <div key={title} className="space-y-4">
              <h4 className="text-sm font-semibold text-foreground">{title}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border pt-8">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} CareerForge AI. All rights reserved.
          </p>
          <div className="flex gap-6">
            {["Privacy Policy", "Terms of Service"].map((item) => (
              <a key={item} href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ───── Page ───── */
export default function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <LandingNav mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <Hero />
      <TrustBar />
      <FeatureGrid />
      <HowItWorks />
      <CtaBanner />
      <Footer />
    </div>
  );
}
