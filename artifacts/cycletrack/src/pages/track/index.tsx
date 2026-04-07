import { Layout } from "@/components/layout";
import { useState, useEffect, useRef } from "react";
import { useSimulatedGeolocation } from "@/hooks/use-geolocation";
import { Map } from "@/components/map";
import { Button } from "@/components/ui/button";
import { useCreateRide, useUpdateRide } from "@workspace/api-client-react";
import { Play, Square, Pause } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function TrackRide() {
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [rideId, setRideId] = useState<number | null>(null);
  
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { position, path, distanceKm, reset } = useSimulatedGeolocation(isActive && !isPaused);
  
  const createRide = useCreateRide();
  const updateRide = useUpdateRide();

  const currentSpeed = position?.speedKmh || 0;
  const calories = Math.round(distanceKm * 45); // Approximation

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && !isPaused) {
      interval = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, isPaused]);

  const handleStart = () => {
    setIsActive(true);
    setIsPaused(false);
    createRide.mutate(
      { data: { title: `Morning Ride ${new Date().toLocaleDateString()}` } },
      {
        onSuccess: (data) => setRideId(data.id),
      }
    );
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleStop = () => {
    if (rideId) {
      updateRide.mutate(
        {
          id: rideId,
          data: {
            status: "completed",
            finishedAt: new Date().toISOString(),
            distanceKm: distanceKm,
            durationSeconds: elapsedSeconds,
            avgSpeedKmh: elapsedSeconds > 0 ? (distanceKm / (elapsedSeconds / 3600)) : 0,
            caloriesBurned: calories,
            routePoints: path,
          }
        },
        {
          onSuccess: () => {
            toast({ title: "Ride Saved", description: "Your ride has been successfully logged." });
            reset();
            setLocation(`/rides/${rideId}`);
          }
        }
      );
    }
    setIsActive(false);
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const mapCenter = position ? [position.lat, position.lng] as [number, number] : [51.505, -0.09] as [number, number];
  const mappedPath = path.map(p => [p.lat, p.lng] as [number, number]);

  return (
    <Layout>
      <div className="h-[calc(100vh-2rem)] md:h-[calc(100vh-4rem)] flex flex-col gap-4">
        
        {/* Telemetry Display */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-card border border-border p-4 rounded-xl text-center">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Time</p>
            <p className="text-3xl font-black font-mono text-primary tabular-nums">{formatTime(elapsedSeconds)}</p>
          </div>
          <div className="bg-card border border-border p-4 rounded-xl text-center">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Speed</p>
            <p className="text-3xl font-black font-mono tabular-nums">{currentSpeed.toFixed(1)} <span className="text-sm text-muted-foreground">km/h</span></p>
          </div>
          <div className="bg-card border border-border p-4 rounded-xl text-center">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Distance</p>
            <p className="text-3xl font-black font-mono tabular-nums">{distanceKm.toFixed(2)} <span className="text-sm text-muted-foreground">km</span></p>
          </div>
          <div className="bg-card border border-border p-4 rounded-xl text-center">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Energy</p>
            <p className="text-3xl font-black font-mono tabular-nums">{calories} <span className="text-sm text-muted-foreground">kcal</span></p>
          </div>
        </div>

        {/* Map */}
        <div className="flex-1 rounded-xl overflow-hidden border border-border relative">
          <Map center={mapCenter} path={mappedPath} currentPosition={position ? [position.lat, position.lng] : undefined} zoom={15} />
          
          {/* Controls Overlay */}
          <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 z-10 px-4">
            {!isActive ? (
              <Button size="lg" onClick={handleStart} className="rounded-full w-24 h-24 bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_30px_rgba(0,255,0,0.3)]">
                <Play className="h-10 w-10 ml-2" />
              </Button>
            ) : (
              <>
                <Button size="lg" variant="secondary" onClick={handlePause} className="rounded-full w-20 h-20 bg-card hover:bg-white/10 text-white shadow-lg">
                  {isPaused ? <Play className="h-8 w-8 ml-1" /> : <Pause className="h-8 w-8" />}
                </Button>
                <Button size="lg" variant="destructive" onClick={handleStop} className="rounded-full w-20 h-20 bg-destructive hover:bg-destructive/90 text-white shadow-[0_0_30px_rgba(255,0,0,0.3)]">
                  <Square className="h-8 w-8" />
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
