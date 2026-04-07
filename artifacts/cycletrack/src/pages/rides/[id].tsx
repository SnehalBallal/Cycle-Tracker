import { Layout } from "@/components/layout";
import { useGetRide, getGetRideQueryKey } from "@workspace/api-client-react";
import { useRoute } from "wouter";
import { Map } from "@/components/map";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { Flame, Map as MapIcon, Timer, Zap, Mountain } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function RideDetail() {
  const [, params] = useRoute("/rides/:id");
  const rideId = params?.id ? parseInt(params.id) : 0;

  const { data: ride, isLoading } = useGetRide(rideId, {
    query: {
      enabled: !!rideId,
      queryKey: getGetRideQueryKey(rideId),
    },
  });

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hrs}h ${mins}m`;
  };

  const path = ride?.routePoints?.map((p) => [p.lat, p.lng] as [number, number]) || [];
  const center = path.length > 0 ? path[Math.floor(path.length / 2)] : [51.505, -0.09] as [number, number];

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        {isLoading ? (
          <div>
            <Skeleton className="h-8 w-64 bg-white/5 mb-2" />
            <Skeleton className="h-4 w-48 bg-white/5" />
          </div>
        ) : ride ? (
          <>
            <div className="flex flex-col gap-1">
              <h2 className="text-sm font-mono text-primary uppercase tracking-widest">
                {format(new Date(ride.startedAt), "MMM d, yyyy")}
              </h2>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{ride.title}</h1>
              {ride.bikeName && <p className="text-muted-foreground">Bike: {ride.bikeName}</p>}
            </div>

            <div className="h-[400px] w-full rounded-xl overflow-hidden border border-border">
              {path.length > 0 ? (
                <Map center={center} path={path} zoom={13} />
              ) : (
                <div className="h-full w-full bg-muted flex items-center justify-center text-muted-foreground">
                  No route data available
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatItem label="Distance" value={`${(ride.distanceKm || 0).toFixed(2)} km`} icon={<MapIcon />} />
              <StatItem label="Duration" value={formatDuration(ride.durationSeconds || 0)} icon={<Timer />} />
              <StatItem label="Avg Speed" value={`${(ride.avgSpeedKmh || 0).toFixed(1)} km/h`} icon={<Zap />} />
              <StatItem label="Max Speed" value={`${(ride.maxSpeedKmh || 0).toFixed(1)} km/h`} icon={<Zap className="text-red-500" />} />
              <StatItem label="Calories" value={`${ride.caloriesBurned || 0} kcal`} icon={<Flame className="text-orange-500" />} />
              <StatItem label="Elevation" value={`${ride.elevationGainM || 0} m`} icon={<Mountain />} />
            </div>

            {ride.notes && (
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <h3 className="text-sm font-mono text-primary uppercase tracking-widest mb-2">Notes</h3>
                  <p className="text-foreground">{ride.notes}</p>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <div className="text-center py-12">Ride not found</div>
        )}
      </div>
    </Layout>
  );
}

function StatItem({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <Card className="bg-card border-border">
      <CardContent className="p-4 flex items-center gap-4">
        <div className="p-2 bg-white/5 rounded-lg text-primary">{icon}</div>
        <div>
          <p className="text-xs text-muted-foreground font-mono uppercase">{label}</p>
          <p className="font-bold text-lg">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
