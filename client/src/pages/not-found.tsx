import { Link } from "wouter";
import { AlertTriangle } from "lucide-react";
import { NeonButton } from "@/components/ui/neon-button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background">
      <div className="text-center space-y-6 max-w-md px-6">
        <div className="flex justify-center">
          <AlertTriangle className="h-24 w-24 text-destructive animate-pulse" />
        </div>
        <h1 className="text-4xl font-display font-bold text-gradient">SYSTEM ERROR 404</h1>
        <p className="text-muted-foreground font-mono">
          The requested trajectory coordinates could not be found in the current timeline.
        </p>
        <Link href="/">
          <NeonButton variant="outline" className="w-full">
            Return to Base
          </NeonButton>
        </Link>
      </div>
    </div>
  );
}
