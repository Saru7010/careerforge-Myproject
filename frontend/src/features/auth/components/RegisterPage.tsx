
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { Layers } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { registerSchema } from "@/lib/validators";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { z } from "zod";

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: registerUser, isLoading } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    try {
      await registerUser(data);
      navigate("/dashboard", { replace: true });
    } catch {
      // error already toasted in useAuth
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-primary/90 via-primary to-violet-600 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 backdrop-blur">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold">CareerForge AI</span>
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl font-bold leading-tight">
            Start your placement journey today
          </h2>
          <ul className="space-y-3 text-white/80">
            {[
              "AI-powered resume scoring &amp; feedback",
              "LeetCode &amp; coding progress tracker",
              "Job application pipeline &amp; status board",
              "Personalized AI career coach",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">✓</span>
                <span dangerouslySetInnerHTML={{ __html: item }} />
              </li>
            ))}
          </ul>
        </div>
        <p className="text-white/50 text-sm">Free to get started. No credit card required.</p>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        {/* Mobile logo */}
        <div className="mb-8 flex items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Layers className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-foreground">CareerForge AI</span>
        </div>

        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-foreground">Create your account</h1>
            <p className="text-sm text-muted-foreground">Free forever. No credit card needed.</p>
          </div>

          <form id="register-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              id="register-fullname"
              label="Full Name"
              placeholder="Arjun Sharma"
              autoComplete="name"
              error={errors.fullName?.message}
              {...register("fullName")}
            />
            <Input
              id="register-email"
              label="Email"
              type="email"
              placeholder="you@college.edu"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <PasswordInput
              id="register-password"
              label="Password"
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register("password")}
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                id="register-college"
                label="College (optional)"
                placeholder="IIT Bombay"
                error={errors.collegeName?.message}
                {...register("collegeName")}
              />
              <Input
                id="register-branch"
                label="Branch (optional)"
                placeholder="CSE"
                error={errors.branch?.message}
                {...register("branch")}
              />
            </div>

            <Input
              id="register-grad-year"
              label="Graduation Year (optional)"
              type="number"
              placeholder="2026"
              error={errors.graduationYear?.message}
              {...register("graduationYear")}
            />

            <Button
              id="register-submit-btn"
              type="submit"
              className="w-full"
              loading={isLoading}
            >
              Create account
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login"
              id="go-to-login-link"
              className="font-medium text-primary hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
