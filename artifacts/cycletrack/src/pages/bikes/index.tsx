import { Layout } from "@/components/layout";
import { useListBikes, getListBikesQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Bike as BikeIcon, Plus, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BikesList() {
  const { data: bikes, isLoading } = useListBikes(undefined, { query: { queryKey: getListBikesQueryKey() } });

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-mono text-primary uppercase tracking-widest">Garage</h2>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">My Bikes</h1>
          </div>
          <Link href="/bikes/new">
            <Button className="bg-primary text-black hover:bg-primary/90">
              <Plus className="h-4 w-4 mr-2" /> Add Bike
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {/* Loading state omitted for brevity, fallback is fine */}
             <div className="h-32 bg-white/5 animate-pulse rounded-xl border border-border"></div>
          </div>
        ) : bikes?.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-border rounded-xl bg-white/5">
            <BikeIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium">No bikes in garage</h3>
            <p className="text-muted-foreground mt-2">Add your first bike to start tracking.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bikes?.map((bike) => (
              <Card key={bike.id} className="bg-card border-border overflow-hidden group">
                <div className="h-2 w-full" style={{ backgroundColor: bike.color || '#22c55e' }} />
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold">{bike.name}</h3>
                      <p className="text-sm text-muted-foreground uppercase tracking-widest font-mono mt-1">{bike.type}</p>
                    </div>
                    <div className="p-2 bg-white/5 rounded-lg">
                      <BikeIcon className="h-5 w-5 text-primary" style={{ color: bike.color || undefined }} />
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-border">
                    <p className="text-xs text-muted-foreground font-mono uppercase mb-1">Odometer</p>
                    <p className="text-2xl font-black tabular-nums">{(bike.totalDistanceKm || 0).toFixed(1)} <span className="text-sm font-normal text-muted-foreground">km</span></p>
                  </div>
                  
                  {bike.notes && (
                    <div className="mt-4 text-sm text-muted-foreground flex gap-2 items-start bg-white/5 p-2 rounded">
                      <Info className="h-4 w-4 shrink-0 mt-0.5" />
                      <p className="line-clamp-2">{bike.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
