import {
  ArrowRight,
  BarChart3,
  Check,
  CreditCard,
  Globe,
  ShieldCheck,
  Users,
  CalendarCheck,
} from "lucide-react";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const features = [
  {
    icon: Globe,
    title: "White-Label Gym Websites",
    description:
      "Every gym gets a branded, mobile-first public website with subdomain and future custom domain support.",
  },
  {
    icon: Users,
    title: "Member & Plan Management",
    description:
      "Track joining dates, active membership plans, expiry alerts, and member status in one clean dashboard.",
  },
  {
    icon: CreditCard,
    title: "Payment & Revenue Tracking",
    description:
      "Monitor paid, pending, and overdue invoices with monthly revenue summaries and payment history.",
  },
  {
    icon: CalendarCheck,
    title: "Attendance Check-Ins",
    description:
      "Fast daily member check-ins with attendance logs and active membership verification.",
  },
  {
    icon: BarChart3,
    title: "Actionable Analytics",
    description:
      "Real-time visibility into member retention, plan performance, and monthly recurring revenue.",
  },
  {
    icon: ShieldCheck,
    title: "Database-Level Isolation",
    description:
      "Built on PostgreSQL Row Level Security so every gym's data remains strictly isolated.",
  },
];

const pricingTiers = [
  {
    name: "Standard",
    price: "$49",
    period: "/month",
    description: "Everything an independent gym needs to run operations and launch online.",
    features: [
      "Branded gym website (subdomain)",
      "Member & plan management",
      "Payment & expiry tracking",
      "Attendance check-in logs",
      "Online enquiry & lead capture",
    ],
    highlighted: false,
  },
  {
    name: "Premium",
    price: "$99",
    period: "/month",
    description: "For growing fitness brands that want custom templates and advanced controls.",
    features: [
      "Everything in Standard",
      "Premium customizable website templates",
      "Custom domain support (coming soon)",
      "Multi-staff role permissions",
      "Priority onboarding & analytics",
    ],
    highlighted: true,
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
                Multi-Tenant Gym Management &amp; Website SaaS
              </span>
              <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
                Power every gym with its own{" "}
                <span className="text-primary">branded website</span> and{" "}
                <span className="text-accent">operations hub</span>
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
                GymSphere gives independent gym owners a complete white-label web
                presence and a private management dashboard for members, plans,
                payments, and attendance—isolated and secure by design.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <a href="#pricing">
                  <Button size="lg" className="w-full sm:w-auto">
                    View SaaS Plans
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
                <a href="#features">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Explore Platform
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Built for modern fitness businesses
              </h2>
              <p className="mt-4 text-muted-foreground">
                One commercial platform engineered for Super Admins, Gym Owners,
                and their members.
              </p>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card key={feature.title} className="transition-shadow hover:shadow-md">
                    <CardHeader>
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <CardTitle>{feature.title}</CardTitle>
                      <CardDescription>{feature.description}</CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="border-t border-border bg-muted/40 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Simple, transparent SaaS pricing
              </h2>
              <p className="mt-4 text-muted-foreground">
                Choose the plan that fits your gym&apos;s stage of growth.
              </p>
            </div>

            <div className="mx-auto mt-14 grid max-w-4xl gap-8 md:grid-cols-2">
              {pricingTiers.map((tier) => (
                <Card
                  key={tier.name}
                  className={
                    tier.highlighted
                      ? "border-primary ring-1 ring-primary"
                      : undefined
                  }
                >
                  <CardHeader>
                    <CardTitle className="text-xl">{tier.name}</CardTitle>
                    <CardDescription>{tier.description}</CardDescription>
                    <div className="pt-4">
                      <span className="text-4xl font-bold">{tier.price}</span>
                      <span className="text-sm text-muted-foreground">
                        {tier.period}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 text-sm">
                      {tier.features.map((item) => (
                        <li key={item} className="flex items-center gap-2.5">
                          <Check className="h-4 w-4 shrink-0 text-accent" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button
                      variant={tier.highlighted ? "primary" : "outline"}
                      className="w-full"
                    >
                      Choose {tier.name}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
