import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { PageHeader } from "@/components/feedback/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  User, Lock, Palette, ShieldAlert, Moon, Sun, Save
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  collegeName: string | null;
  branch: string | null;
  graduationYear: number | null;
  role: string;
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const qc = useQueryClient();
  const { user: authUser, updateUser } = useAuth();

  // Profile Form States
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [branch, setBranch] = useState("");
  const [graduationYear, setGraduationYear] = useState("");

  // Password Form States
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Fetch profile
  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ["user-profile"],
    queryFn: async () => {
      const res = await api.get<{ data: UserProfile }>("/users/profile");
      return res.data.data;
    }
  });

  // Keep state in sync if data loads later
  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setEmail(profile.email);
      setCollegeName(profile.collegeName || "");
      setBranch(profile.branch || "");
      setGraduationYear(profile.graduationYear ? String(profile.graduationYear) : "");
    }
  }, [profile]);

  // Mutations
  const updateProfileMutation = useMutation({
    mutationFn: async (updated: Partial<UserProfile>) => {
      const res = await api.put<{ data: UserProfile }>("/users/profile", updated);
      return res.data.data;
    },
    onSuccess: (data) => {
      toast.success("Profile updated successfully!");
      qc.invalidateQueries({ queryKey: ["user-profile"] });
      // Update auth context state as well
      if (authUser && updateUser) {
        updateUser({
          ...authUser,
          fullName: data.fullName,
          email: data.email
        });
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Failed to update profile");
    }
  });

  const changePasswordMutation = useMutation({
    mutationFn: async (payload: any) => {
      await api.post("/users/change-password", payload);
    },
    onSuccess: () => {
      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Failed to change password");
    }
  });

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      toast.error("Name and Email are required");
      return;
    }
    updateProfileMutation.mutate({
      fullName,
      email,
      collegeName: collegeName || null,
      branch: branch || null,
      graduationYear: graduationYear ? Number(graduationYear) : null
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("All password fields are required");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match");
      return;
    }
    changePasswordMutation.mutate({
      currentPassword,
      newPassword
    });
  };

  return (
    <PageHeader
      title="Settings"
      description="Manage your student profile, security credentials, and application preferences"
    >
      <div className="grid gap-6 md:grid-cols-3">
        {/* Left Col - Theme & Info */}
        <div className="space-y-6">
          {/* Preferences / Theme */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <Palette className="h-4 w-4 text-primary" /> Appearance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-muted-foreground">Select your interface color theme preference.</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setTheme("light")}
                  className={`
                    flex items-center justify-center gap-2 rounded-lg border p-2.5 text-xs font-semibold transition-all
                    ${theme === "light"
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border hover:bg-muted text-muted-foreground"
                    }
                  `}
                >
                  <Sun className="h-4 w-4" /> Light
                </button>
                <button
                  onClick={() => setTheme("dark")}
                  className={`
                    flex items-center justify-center gap-2 rounded-lg border p-2.5 text-xs font-semibold transition-all
                    ${theme === "dark"
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border hover:bg-muted text-muted-foreground"
                    }
                  `}
                >
                  <Moon className="h-4 w-4" /> Dark
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Quick security notice */}
          <Card className="border-destructive/20 bg-destructive/5 text-destructive">
            <CardHeader className="pb-1">
              <CardTitle className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4" /> Security Note
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] leading-relaxed">
              Never share your placement credentials or authorization tokens with anyone. AI Coach API limits are monitored per user account.
            </CardContent>
          </Card>
        </div>

        {/* Right Col - Profile & Password */}
        <div className="md:col-span-2 space-y-6">
          {/* Profile Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-1.5">
                <User className="h-5 w-5 text-primary" /> Student Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <div className="grid grid-cols-3 gap-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>
              ) : (
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Full Name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. John Doe"
                      required
                    />
                    <Input
                      label="Email Address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. john@college.edu"
                      type="email"
                      required
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <Input
                        label="College/University Name"
                        value={collegeName}
                        onChange={(e) => setCollegeName(e.target.value)}
                        placeholder="e.g. National Institute of Technology"
                      />
                    </div>
                    <Input
                      label="Graduation Year"
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder="e.g. 2026"
                      type="number"
                    />
                  </div>

                  <Input
                    label="Academic Branch / Major"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="e.g. Computer Science and Engineering"
                  />

                  <div className="flex justify-end pt-2">
                    <Button type="submit" disabled={updateProfileMutation.isPending} className="gap-2">
                      <Save className="h-4 w-4" />
                      {updateProfileMutation.isPending ? "Saving..." : "Save Profile Details"}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Password Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-1.5">
                <Lock className="h-5 w-5 text-primary" /> Security & Password
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <Input
                  label="Current Password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  type="password"
                  placeholder="••••••••"
                  required
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    type="password"
                    placeholder="Min 8 characters"
                    required
                  />
                  <Input
                    label="Confirm New Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    type="password"
                    placeholder="Re-enter new password"
                    required
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" variant="outline" disabled={changePasswordMutation.isPending}>
                    {changePasswordMutation.isPending ? "Changing..." : "Change Password"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageHeader>
  );
}
