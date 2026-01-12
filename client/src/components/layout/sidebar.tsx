import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Target, CalendarDays, BrainCircuit, LogOut, User } from "lucide-react";
import { NeonButton } from "../ui/neon-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/goals", icon: Target, label: "Goals Protocol" },
    { href: "/daily", icon: CalendarDays, label: "Daily Ops" },
    { href: "/chat", icon: BrainCircuit, label: "AI Oracle" },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-background/80 backdrop-blur-xl border-r border-white/10 flex flex-col z-50">
      <div className="p-6 border-b border-white/5">
        <h1 className="text-2xl font-display font-bold">
          <span className="text-primary">LIFE</span>
          <span className="text-foreground">OS</span>
        </h1>
        <p className="text-xs text-muted-foreground font-mono mt-1">v2.0.35 // BETA</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <div
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 group border border-transparent",
                location === item.href
                  ? "bg-primary/10 border-primary/20 text-primary shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              <item.icon className={cn("w-5 h-5", location === item.href && "animate-pulse")} />
              <span className="font-display font-medium tracking-wide">{item.label}</span>
            </div>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5 space-y-4">
        <div className="flex items-center gap-3 px-2">
          <Avatar className="h-10 w-10 border border-white/10">
            <AvatarImage src={user?.profileImageUrl} />
            <AvatarFallback className="bg-primary/20 text-primary font-bold">
              {user?.firstName?.[0] || <User className="w-4 h-4" />}
            </AvatarFallback>
          </Avatar>
          <div className="overflow-hidden">
            <p className="text-sm font-medium truncate text-foreground">{user?.firstName || "User"}</p>
            <p className="text-xs text-muted-foreground truncate font-mono">{user?.email}</p>
          </div>
        </div>
        <NeonButton 
          variant="ghost" 
          className="w-full justify-start text-xs h-9"
          onClick={() => logout()}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Disconnect
        </NeonButton>
      </div>
    </aside>
  );
}
