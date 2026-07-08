import { Moon, Sun, Bell, LogOut, User } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useTheme } from "@/context/ThemeContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function TopNav() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const initials = user?.fullName
    ? user.fullName.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4 shrink-0">
      {/* Left: page title placeholder */}
      <div className="hidden md:flex items-center gap-2">
        <span className="text-sm font-semibold text-foreground">
          {user ? `Welcome, ${user.fullName.split(" ")[0]}` : "Dashboard"}
        </span>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2 ml-auto">
        {/* Theme toggle */}
        <button
          id="theme-toggle-btn"
          onClick={toggleTheme}
          className="p-2 rounded-control text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notifications */}
        <button
          id="notifications-btn"
          className="p-2 rounded-control text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
        </button>

        {/* User menu */}
        <div className="relative">
          <button
            id="user-menu-btn"
            onClick={() => setUserMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-control px-2 py-1.5 text-sm hover:bg-muted transition-colors"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
              {initials}
            </div>
            <span className="hidden md:inline text-sm font-medium text-foreground max-w-[120px] truncate">
              {user?.fullName ?? "Account"}
            </span>
          </button>

          {userMenuOpen && (
            <div
              className="absolute right-0 top-full mt-1 w-48 rounded-card border border-border bg-card shadow-lg z-50"
              role="menu"
            >
              <div className="px-3 py-2 border-b border-border">
                <p className="text-xs font-semibold text-foreground truncate">{user?.fullName}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
              <div className="p-1">
                <button
                  id="profile-settings-btn"
                  className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                  onClick={() => { navigate("/settings"); setUserMenuOpen(false); }}
                >
                  <User className="h-3.5 w-3.5" /> Profile settings
                </button>
                <button
                  id="logout-btn"
                  className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-sm text-danger hover:bg-destructive/10 transition-colors"
                  onClick={() => { logout(); setUserMenuOpen(false); }}
                >
                  <LogOut className="h-3.5 w-3.5" /> Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
