import { Layout } from "@/components/layout";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import RidesList from "@/pages/rides/index";
import RideDetail from "@/pages/rides/[id]";
import TrackRide from "@/pages/track/index";
import BikesList from "@/pages/bikes/index";
import NewBike from "@/pages/bikes/new";
import Stats from "@/pages/stats/index";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/rides" component={RidesList} />
      <Route path="/rides/:id" component={RideDetail} />
      <Route path="/track" component={TrackRide} />
      <Route path="/bikes" component={BikesList} />
      <Route path="/bikes/new" component={NewBike} />
      <Route path="/stats" component={Stats} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;