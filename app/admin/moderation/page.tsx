import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function ModerationDashboard() {
  return (
    <div className="min-h-screen bg-white p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Content Moderation</h1>
        <p className="text-sm text-muted-foreground">Review listings for quality and compliance.</p>
      </div>

      <Card className="border border-border shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Next Steps</CardTitle>
          <CardDescription>Placeholder panel for listing approvals.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          - Pending product reviews, image checks, and policy enforcement.
        </CardContent>
      </Card>
    </div>
  )
}
