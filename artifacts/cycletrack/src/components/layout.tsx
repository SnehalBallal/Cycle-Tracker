import { Link, useLocation } from "wouter";
import { Activity, Bike, Home, Navigation, BarChart2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

const navItems = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/track", label: "Track Ride", icon: Navigation },
  { href: "/rides", label: "Rides", icon: Activity },
  { href: "/bikes", label: "Bikes", icon: Bike },
  { href: "/stats", label: "Stats", icon: BarChart2 },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      {/* Sidebar for desktop, bottom nav for mobile */}
      <aside className="fixed bottom-0 left-0 right-0 z-50 md:sticky md:top-0 md:w-64 md:h-screen bg-card border-t md:border-t-0 md:border-r border-border md:flex md:flex-col shadow-2xl md:shadow-none">
        <div className="hidden md:flex items-center gap-3 px-6 py-8 border-b border-border">
          <div className="h-10 w-10 bg-primary flex items-center justify-center rounded-xl rotate-12 transition-transform hover:rotate-45 duration-300">
            <Activity className="h-6 w-6 text-black -rotate-12" />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight leading-none">CycleTrack</h1>
            <p className="text-[10px] text-primary uppercase font-mono tracking-widest mt-1">Pro Telemetry</p>
          </div>
        </div>
        
        <nav className="flex md:flex-col justify-around md:justify-start px-2 md:px-4 py-2 md:py-6 gap-1 md:gap-2 flex-1">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="flex-1 md:flex-none">
                <div
                  className={cn(
                    "flex flex-col md:flex-row items-center gap-1 md:gap-3 px-3 py-2 md:py-3 md:px-4 rounded-lg transition-all cursor-pointer group relative overflow-hidden",
                    isActive
                      ? "text-primary md:bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary hidden md:block rounded-r-full" />
                  )}
                  <Icon className={cn("h-5 w-5 md:h-5 md:w-5 transition-transform group-hover:scale-110", isActive && "text-primary")} />
                  <span className="text-[10px] md:text-sm font-medium tracking-wide">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 pb-16 md:pb-0 relative min-h-[100dvh] overflow-x-hidden">
        {/* Subtle background glow */}
        <div className="pointer-events-none absolute -top-40 -right-40 w-96 h-96 bg-primary/5 rounded-full blur-[120px]" />
        
        <div className="p-4 md:p-8 max-w-6xl mx-auto min-h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
