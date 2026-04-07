import { Layout } from "@/components/layout";
import { useGetDashboardStats, getGetDashboardStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Map, Timer, Flame, Zap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats({ query: { queryKey: getGetDashboardStatsQueryKey() } });

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hrs}h ${mins}m`;
  };

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col gap-1">
          <h2 className="text-sm font-mono text-primary uppercase tracking-widest">Overview</h2>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Rider Dashboard</h1>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="border-border bg-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <Skeleton className="h-4 w-24 bg-white/5" />
                  <Skeleton className="h-8 w-8 rounded-full bg-white/5" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-32 bg-white/5 mb-2" />
                  <Skeleton className="h-3 w-20 bg-white/5" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : stats ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Distance"
                value={`${stats.totalDistanceKm.toFixed(1)} km`}
                subtitle="All time"
                icon={<Map className="h-5 w-5 text-primary" />}
                trend={`${stats.thisWeekDistanceKm.toFixed(1)} km this week`}
              />
              <StatCard
                title="Saddle Time"
                value={formatDuration(stats.totalDurationSeconds)}
                subtitle="Total duration"
                icon={<Timer className="h-5 w-5 text-blue-500" />}
              />
              <StatCard
                title="Avg Speed"
                value={`${stats.avgSpeedKmh.toFixed(1)} km/h`}
                subtitle="Overall pace"
                icon={<Zap className="h-5 w-5 text-yellow-500" />}
              />
              <StatCard
                title="Energy Burned"
                value={`${stats.totalCaloriesBurned.toLocaleString()} kcal`}
                subtitle="Fuel consumed"
                icon={<Flame className="h-5 w-5 text-orange-500" />}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="bg-card border-border border relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                  <Activity className="h-32 w-32" />
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">This Week's Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end gap-4">
                    <div className="text-5xl font-black text-primary font-mono tabular-nums tracking-tighter">
                      {stats.thisWeekDistanceKm.toFixed(1)}
                    </div>
                    <div className="text-xl text-muted-foreground pb-1 font-mono tracking-widest uppercase">KM</div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">
                    Across {stats.thisWeekRides} rides
                  </p>
                </CardContent>
              </Card>
              
              <Card className="bg-card border-border border">
                <CardHeader>
                  <CardTitle className="text-lg">Current Fleet</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-5xl font-black text-white font-mono tabular-nums tracking-tighter">
                    {stats.activeBikes}
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">
                    Active bikes in garage
                  </p>
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          <div className="p-8 text-center border border-border border-dashed rounded-xl bg-white/5">
            <p className="text-muted-foreground">Unable to load stats. Check server connection.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatCard({ 
  title, 
  value, 
  subtitle, 
  icon, 
  trend 
}: { 
  title: string; 
  value: string | number; 
  subtitle: string; 
  icon: React.ReactNode;
  trend?: string;
}) {
  return (
    <Card className="bg-card border-border hover:border-white/20 transition-colors group relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="h-8 w-8 rounded-full bg-white/5 flex items-center justify-center">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-mono tracking-tight">{value}</div>
        <p className="text-xs text-muted-foreground mt-1 flex justify-between">
          <span>{subtitle}</span>
          {trend && <span className="text-primary">{trend}</span>}
        </p>
      </CardContent>
    </Card>
  );
}
