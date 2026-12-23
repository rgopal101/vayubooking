
import FlightSearchForm from "@/components/FlightSearchForm";
import { Plane, Clock, Shield } from "lucide-react";
import Seo from "@/components/Seo";

const popularRoutes = [
  // USA to India - USD
  { from: "New York", to: "Hyderabad", price: "$399", currency: "USD" },
  { from: "New York", to: "Mumbai", price: "$429", currency: "USD" },
  { from: "Chicago", to: "Chennai", price: "$419", currency: "USD" },
  { from: "San Francisco", to: "Bangalore", price: "$449", currency: "USD" },
  { from: "Los Angeles", to: "Mumbai", price: "$439", currency: "USD" },
  { from: "Dallas", to: "Hyderabad", price: "$459", currency: "USD" },

  // Canada to India - CAD
  { from: "Toronto", to: "Chennai", price: "CA$1,099", currency: "CAD" },
  { from: "Toronto", to: "Mumbai", price: "CA$1,149", currency: "CAD" },
  { from: "Vancouver", to: "Hyderabad", price: "CA$1,199", currency: "CAD" },
  { from: "Montreal", to: "Mumbai", price: "CA$1,179", currency: "CAD" },
  { from: "Calgary", to: "Chennai", price: "CA$1,229", currency: "CAD" },
  { from: "Edmonton", to: "Bangalore", price: "CA$1,249", currency: "CAD" },
];

export default function FlightsPage() { 
  const usaRoutes = popularRoutes.filter(
    (route) => route.currency === "USD"
  );

  const canadaRoutes = popularRoutes.filter(
    (route) => route.currency === "CAD"
  );

  return (
    <>
      <Seo
        title="USA & Canada to India Flights | Vayubooking"
        description="Book affordable flights from USA and Canada to India. Compare airlines, find exclusive airfare deals, and book your journey in USD or CAD."
      />

      {/* Hero */}
      <section className="bg-brand-gradient pt-28 pb-16">
        <div className="container-site">
          <div className="text-center mb-8">
            <div className="badge-teal-hero mx-auto mb-3 w-fit">
              <Plane className="w-3.5 h-3.5" />
              USA & Canada to India Flights
            </div>

            <h1 className="font-display text-3xl md:text-5xl font-bold text-white mb-3">
              Book Flights to India at{" "}
              <span className="text-cta">Best Prices</span>
            </h1>

            <p className="text-white/80 text-lg max-w-2xl mx-auto">
              Find affordable flights from the USA and Canada to India.
              Compare airlines and book your journey in USD or CAD.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-6 md:p-8 shadow-lg max-w-5xl mx-auto">
            <FlightSearchForm />
          </div>
        </div>
      </section>

      {/* USA to India */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">
              Flights from USA to India
            </h2>
            <p className="text-muted-foreground">
              Explore popular routes from the United States to India.
              Prices displayed in US Dollars (USD).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {usaRoutes.map((route) => (
              <div
                key={`${route.from}-${route.to}`}
                className="flex items-center justify-between p-4 bg-card rounded-xl border border-border card-lift group cursor-pointer hover:border-primary/40"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                    <Plane className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">
                      {route.from} → {route.to}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      USA to India · One way
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-display font-bold text-primary">
                    {route.price}
                  </p>
                  <p className="text-xs text-muted-foreground">onwards</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Canada to India */}
      <section className="section-pad bg-muted">
        <div className="container-site">
          <div className="mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">
              Flights from Canada to India
            </h2>
            <p className="text-muted-foreground">
              Discover affordable flights from Canada to major Indian cities.
              Prices displayed in Canadian Dollars (CAD).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {canadaRoutes.map((route) => (
              <div
                key={`${route.from}-${route.to}`}
                className="flex items-center justify-between p-4 bg-card rounded-xl border border-border card-lift group cursor-pointer hover:border-primary/40"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center">
                    <Plane className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">
                      {route.from} → {route.to}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Canada to India · One way
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-display font-bold text-primary">
                    {route.price}
                  </p>
                  <p className="text-xs text-muted-foreground">onwards</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Flight Tips */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Clock,
                title: "Book Early & Save",
                desc: "Book your international flights early to find better airfare deals.",
              },
              {
                icon: Shield,
                title: "Flexible Fares",
                desc: "Compare refundable and flexible ticket options for peace of mind.",
              },
              {
                icon: Plane,
                title: "Baggage Included",
                desc: "Review airline baggage allowances and fare conditions before booking.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex gap-4 p-6 bg-muted rounded-2xl"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-gradient flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground mb-1">
                    {title}
                  </h3>
                  <p className="text-muted-foreground text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
