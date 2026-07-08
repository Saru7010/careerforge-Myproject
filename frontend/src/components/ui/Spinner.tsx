import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";

const spinnerVariants = cva("animate-spin text-primary", {
  variants: {
    size: {
      sm: "h-4 w-4",
      md: "h-6 w-6",
      lg: "h-10 w-10",
    },
  },
  defaultVariants: { size: "md" },
});

interface SpinnerProps extends VariantProps<typeof spinnerVariants> {
  className?: string;
  fullPage?: boolean;
}

export function Spinner({ size, className, fullPage = false }: SpinnerProps) {
  const icon = (
    <Loader2 className={spinnerVariants({ size, className })} aria-label="Loading" />
  );

  if (fullPage) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          {icon}
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return icon;
}
