import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import Home from "@/pages/Home";
import CatDashboard from "@/pages/CatDashboard";
import CatForm from "@/pages/CatForm";
import ReminderForm from "@/pages/ReminderForm";
import Shop from "@/pages/Shop";
import Stickers from "@/pages/Stickers";
import NotFound from "@/pages/not-found";
import { ReminderManager } from "@/components/ReminderManager";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/add-cat" component={CatForm} />
      <Route path="/cat/:id" component={CatDashboard} />
      <Route path="/cat/:id/edit" component={CatForm} />
      <Route path="/cat/:catId/add-reminder" component={ReminderForm} />
      <Route path="/shop" component={Shop} />
      <Route path="/stickers" component={Stickers} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ReminderManager />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
