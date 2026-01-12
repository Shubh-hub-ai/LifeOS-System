import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface NeonButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  isLoading?: boolean;
}

export const NeonButton = forwardRef<HTMLButtonElement, NeonButtonProps>(
  ({ className, variant = "primary", isLoading, children, ...props }, ref) => {
    const variants = {
      primary: "bg-primary/10 text-primary border-primary/50 hover:bg-primary/20 hover:border-primary hover:shadow-[0_0_15px_rgba(6,182,212,0.4)]",
      secondary: "bg-secondary/10 text-secondary border-secondary/50 hover:bg-secondary/20 hover:border-secondary hover:shadow-[0_0_15px_rgba(147,51,234,0.4)]",
      outline: "bg-transparent border-muted hover:border-foreground/50 text-foreground",
      ghost: "bg-transparent border-transparent hover:bg-muted/50 text-muted-foreground hover:text-foreground",
    };

    return (
      <button
        ref={ref}
        disabled={isLoading || props.disabled}
        className={cn(
          "relative px-6 py-2.5 rounded-lg border font-display font-bold tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2",
          variants[variant],
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none",
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
NeonButton.displayName = "NeonButton";
