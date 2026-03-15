import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function SupportStaffDashboard() {
  return (
    <div className="min-h-screen bg-white p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Support Staff</h1>
        <p className="text-sm text-muted-foreground">Order issues, refunds, and customer assistance.</p>
      </div>

      <Card className="border border-border shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Next Steps</CardTitle>
          <CardDescription>Placeholder panel for support workflows.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          - Queue for refund requests, customer tickets, and order escalations.
        </CardContent>
      </Card>
    </div>
  )
}
