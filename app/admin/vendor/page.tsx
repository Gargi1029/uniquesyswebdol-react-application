import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function VendorAdminDashboard() {
  return (
    <div className="min-h-screen bg-white p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Vendor Panel</h1>
        <p className="text-sm text-muted-foreground">Manage listings, inventory, and orders.</p>
      </div>

      <Card className="border border-border shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Next Steps</CardTitle>
          <CardDescription>Placeholder panel for vendor operations.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          - Product listing, inventory tracking, order fulfillment, and revenue reports.
        </CardContent>
      </Card>
    </div>
  )
}
