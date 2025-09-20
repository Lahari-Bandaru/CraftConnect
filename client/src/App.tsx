import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";

import Navigation from "@/components/ui/navigation";
import Landing from "@/pages/landing";
import Marketplace from "@/pages/marketplace";
import ProductDetail from "@/pages/product-detail";
import Dashboard from "@/pages/dashboard";
import Checkout from "@/pages/checkout";
import NotFound from "@/pages/not-found";

// Initialize Stripe
const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLIC_KEY || 
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 
  "pk_test_default"
);

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/checkout" component={Checkout} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Elements stripe={stripePromise}>
        <TooltipProvider>
          <div className="min-h-screen bg-background">
            <Navigation />
            <Router />
            <Toaster />
          </div>
        </TooltipProvider>
      </Elements>
    </QueryClientProvider>
  );
}

export default App;
