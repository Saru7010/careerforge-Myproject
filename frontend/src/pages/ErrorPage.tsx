
import { useNavigate, useRouteError } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function ErrorPage() {
  const error = useRouteError() as any;
  const navigate = useNavigate();

  const message =
    error?.statusText ?? error?.message ?? "An unexpected error occurred.";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10">
        <AlertTriangle className="h-8 w-8 text-destructive" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-foreground">Oops! Something went wrong</h1>
        <p className="max-w-sm text-sm text-muted-foreground">{message}</p>
      </div>
      <div className="flex gap-3">
        <Button id="error-page-reload-btn" variant="outline" onClick={() => window.location.reload()}>
          Reload page
        </Button>
        <Button id="error-page-home-btn" onClick={() => navigate("/")}>
          Go home
        </Button>
      </div>
    </div>
  );
}
