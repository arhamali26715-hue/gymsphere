import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Platform Analytics</h2>
        <p className="text-sm text-muted-foreground">
          Aggregated platform usage and growth metrics.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Analytics Ready</CardTitle>
          <CardDescription>
            Charts will populate automatically as gym and subscription data grows.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-dashed border-border p-8 text-center">
            <p className="text-sm font-medium">No analytics data available yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Real-time revenue and retention charts will be connected in Phase 5.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
