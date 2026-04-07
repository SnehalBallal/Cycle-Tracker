import { Layout } from "@/components/layout";
import { useGetPersonalRecords, getGetPersonalRecordsQueryKey, useGetWeeklyStats, getGetWeeklyStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, Zap, Timer, Flame, CalendarRange } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, parseISO } from "date-fns";

export default function Stats() {
  const { data: prs } = useGetPersonalRecords({ query: { queryKey: getGetPersonalRecordsQueryKey() } });
  const { data: weekly } = useGetWeeklyStats({ query: { queryKey: getGetWeeklyStatsQueryKey() } });

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hrs}h ${mins}m`;
  };

  const chartData = weekly?.map(d => ({
    ...d,
    dateLabel: format(parseISO(d.date), "MMM d"),
    distance: Number(d.distanceKm.toFixed(1))
  })) || [];

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col gap-1">
          <h2 className="text-sm font-mono text-primary uppercase tracking-widest">Analytics</h2>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Performance Data</h1>
        </div>

        <section>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Award className="text-primary"/> Personal Records</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <PRCard title="Longest Ride" value={`${prs?.longestRideKm || 0} km`} icon={<MapIcon />} />
            <PRCard title="Fastest Speed" value={`${prs?.fastestSpeedKmh || 0} km/h`} icon={<Zap className="text-yellow-500"/>} />
            <PRCard title="Max Duration" value={formatDuration(prs?.longestDurationSeconds || 0)} icon={<Timer className="text-blue-500"/>} />
            <PRCard title="Most Calories" value={`${prs?.mostCaloriesInRide || 0} kcal`} icon={<Flame className="text-orange-500"/>} />
            <PRCard title="Best Week" value={`${prs?.bestWeekDistanceKm || 0} km`} icon={<CalendarRange className="text-purple-500"/>} />
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Distance (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="dateLabel" stroke="#888" fontSize={12} tickMargin={10} />
                  <YAxis stroke="#888" fontSize={12} tickFormatter={(v) => `${v}k`} />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                  />
                  <Bar dataKey="distance" fill="hsl(120, 100%, 40%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Duration Trend</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="dateLabel" stroke="#888" fontSize={12} tickMargin={10} />
                  <YAxis stroke="#888" fontSize={12} tickFormatter={(v) => `${Math.round(v/60)}m`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                    labelFormatter={(label) => label}
                    formatter={(val: number) => [Math.round(val/60) + ' min', 'Duration']}
                  />
                  <Line type="monotone" dataKey="durationSeconds" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, fill: '#111', stroke: '#3b82f6', strokeWidth: 2}} activeDot={{r: 6, fill: '#3b82f6'}} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </section>
      </div>
    </Layout>
  );
}

function MapIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" className="lucide lucide-map"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg>
  );
}

function PRCard({ title, value, icon }: { title: string; value: string | number; icon: React.ReactNode }) {
  return (
    <Card className="bg-card border-border bg-gradient-to-br from-white/5 to-transparent relative overflow-hidden">
      <CardContent className="p-4 pt-6 text-center flex flex-col items-center">
        <div className="absolute top-2 right-2 opacity-50">{icon}</div>
        <p className="text-xs text-muted-foreground uppercase font-mono tracking-widest mb-2 z-10">{title}</p>
        <p className="text-xl font-bold font-mono tracking-tight z-10">{value}</p>
      </CardContent>
    </Card>
  );
}
