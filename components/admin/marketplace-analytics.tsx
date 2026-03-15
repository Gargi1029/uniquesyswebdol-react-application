"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface Analytics {
  overview: {
    totalVendors: number
    activeVendors: number
    pendingApplications: number
    pendingKyc: number
    pendingAudits: number
    suspendedVendors: number
    rejectedVendors: number
  }
  conversion: {
    applicationToActiveRate: string
    averageOnboardingDays: number
  }
  distribution: {
    byStage: Record<string, number>
    byStatus: Record<string, number>
  }
  growth: {
    last30Days: number
    growthRate: string
  }
  revenue: {
    totalGmv: number
    monthlyGmv: number
    averageOrderValue: number
    estimatedCommission: number
  }
}

export function MarketplaceAnalytics() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAnalytics()
  }, [])

  async function loadAnalytics() {
    try {
      setLoading(true)
      const res = await fetch("/api/marketplace/analytics")
      const data = await res.json()
      setAnalytics(data.analytics)
    } catch (error) {
      console.error("Failed to load analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card className="border border-border shadow-none">
        <CardContent className="py-8">
          <p className="text-sm text-muted-foreground text-center">Loading analytics...</p>
        </CardContent>
      </Card>
    )
  }

  if (!analytics) return null

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Marketplace Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <CardDescription className="text-xs">Total Vendors</CardDescription>
              <CardTitle className="text-2xl">{analytics.overview.totalVendors}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                {analytics.growth.last30Days} new in last 30 days
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <CardDescription className="text-xs">Active Vendors</CardDescription>
              <CardTitle className="text-2xl">{analytics.overview.activeVendors}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                {analytics.conversion.applicationToActiveRate}% conversion rate
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <CardDescription className="text-xs">Pending Review</CardDescription>
              <CardTitle className="text-2xl">
                {analytics.overview.pendingApplications + analytics.overview.pendingKyc}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 text-xs">
                <Badge variant="secondary" className="text-xs">
                  {analytics.overview.pendingApplications} apps
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {analytics.overview.pendingKyc} KYC
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <CardDescription className="text-xs">Issues</CardDescription>
              <CardTitle className="text-2xl">
                {analytics.overview.suspendedVendors + analytics.overview.rejectedVendors}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 text-xs">
                <Badge variant="destructive" className="text-xs">
                  {analytics.overview.suspendedVendors} suspended
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {analytics.overview.rejectedVendors} rejected
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Distribution Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border border-border shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Onboarding Stage Distribution</CardTitle>
            <CardDescription>Vendors by current onboarding phase</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(analytics.distribution.byStage).map(([stage, count]) => (
                <div key={stage} className="flex items-center justify-between">
                  <span className="text-sm capitalize">{stage.replace(/_/g, " ")}</span>
                  <div className="flex items-center gap-3">
                    <div className="h-2 bg-gray-200 rounded-full w-32">
                      <div
                        className="h-2 bg-blue-600 rounded-full"
                        style={{
                          width: `${(count / analytics.overview.totalVendors) * 100}%`
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium w-8 text-right text-muted-foreground">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Status Breakdown</CardTitle>
            <CardDescription>Vendor account status distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(analytics.distribution.byStatus).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <span className="text-sm capitalize">{status.replace(/_/g, " ")}</span>
                  <div className="flex items-center gap-3">
                    <div className="h-2 bg-gray-200 rounded-full w-32">
                      <div
                        className={`h-2 rounded-full ${
                          status === "active" 
                            ? "bg-green-600" 
                            : status === "suspended" || status === "rejected"
                            ? "bg-red-600"
                            : "bg-yellow-600"
                        }`}
                        style={{
                          width: `${(count / analytics.overview.totalVendors) * 100}%`
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium w-8 text-right text-muted-foreground">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Metrics (Placeholder) */}
      <Card className="border border-border shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Revenue Overview</CardTitle>
          <CardDescription>GMV and commission tracking (connect to orders)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Total GMV</p>
              <p className="text-2xl font-bold text-gray-900">
                ${analytics.revenue.totalGmv.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Monthly GMV</p>
              <p className="text-2xl font-bold text-gray-900">
                ${analytics.revenue.monthlyGmv.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Avg Order Value</p>
              <p className="text-2xl font-bold text-gray-900">
                ${analytics.revenue.averageOrderValue.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Est. Commission</p>
              <p className="text-2xl font-bold text-gray-900">
                ${analytics.revenue.estimatedCommission.toFixed(2)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
