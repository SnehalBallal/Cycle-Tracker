import { Layout } from "@/components/layout";
import { useListRides, getListRidesQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { Activity, Clock, Map, Zap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function RidesList() {
  const { data: rides, isLoading } = useListRides(undefined, {
    query: { queryKey: getListRidesQueryKey() },
  });

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${mins}m`;
  };

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col gap-1">
          <h2 className="text-sm font-mono text-primary uppercase tracking-widest">History</h2>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Ride Logs</h1>
        </div>

        <div className="flex flex-col gap-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="bg-card border-border">
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-6 w-48 bg-white/5" />
                    <Skeleton className="h-4 w-32 bg-white/5" />
                  </div>
                  <Skeleton className="h-10 w-24 bg-white/5" />
                </CardContent>
              </Card>
            ))
          ) : rides?.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-border rounded-xl bg-white/5">
              <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">No rides yet</h3>
              <p className="text-muted-foreground mt-2 mb-6">Hit the track to log your first ride.</p>
              <Link href="/track" className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors">
                Start Tracking
              </Link>
            </div>
          ) : (
            <div className="grid gap-4">
              {rides?.map((ride) => (
                <Link key={ride.id} href={`/rides/${ride.id}`}>
                  <Card className="bg-card border-border hover:border-primary/50 transition-colors cursor-pointer group">
                    <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold group-hover:text-primary transition-colors">{ride.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(ride.startedAt), "MMM d, yyyy • h:mm a")}
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-6 text-sm font-mono">
                        <div>
                          <p className="text-muted-foreground text-xs mb-1 uppercase tracking-wider flex items-center gap-1"><Map className="h-3 w-3"/> KM</p>
                          <p className="font-bold text-lg">{(ride.distanceKm || 0).toFixed(1)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs mb-1 uppercase tracking-wider flex items-center gap-1"><Clock className="h-3 w-3"/> TIME</p>
                          <p className="font-bold text-lg">{formatDuration(ride.durationSeconds || 0)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs mb-1 uppercase tracking-wider flex items-center gap-1"><Zap className="h-3 w-3"/> AVG</p>
                          <p className="font-bold text-lg">{(ride.avgSpeedKmh || 0).toFixed(1)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
