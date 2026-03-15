import { NextResponse } from "next/server"
import { getVendors } from "@/lib/marketplace-store"

export async function GET() {
  try {
    const vendors = await getVendors()
    
    // Calculate marketplace metrics
    const totalVendors = vendors.length
    const activeVendors = vendors.filter((v) => v.status === "active").length
    const pendingApplications = vendors.filter((v) => v.status === "applied").length
    const pendingKyc = vendors.filter((v) => v.kycStatus === "pending").length
    const pendingAudits = vendors.filter((v) => v.onboardingStage === "quality_audit").length
    const suspendedVendors = vendors.filter((v) => v.status === "suspended").length
    const rejectedVendors = vendors.filter((v) => v.status === "rejected").length

    // Calculate conversion rates
    const applicationRate = totalVendors > 0 
      ? ((activeVendors / totalVendors) * 100).toFixed(1)
      : "0"
    
    // Calculate stage distribution
    const stages = vendors.reduce((acc, vendor) => {
      acc[vendor.onboardingStage] = (acc[vendor.onboardingStage] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    // Calculate status distribution
    const statusBreakdown = vendors.reduce((acc, vendor) => {
      acc[vendor.status] = (acc[vendor.status] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    // Mock GMV data - would come from orders in production
    const totalGmv = 0
    const monthlyGmv = 0
    const averageOrderValue = 0

    // Time-based metrics
    const now = new Date()
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    const recentVendors = vendors.filter(
      (v) => new Date(v.createdAt) > last30Days
    ).length

    const analytics = {
      overview: {
        totalVendors,
        activeVendors,
        pendingApplications,
        pendingKyc,
        pendingAudits,
        suspendedVendors,
        rejectedVendors
      },
      conversion: {
        applicationToActiveRate: applicationRate,
        averageOnboardingDays: 0 // TODO: Calculate from onboarding records
      },
      distribution: {
        byStage: stages,
        byStatus: statusBreakdown
      },
      growth: {
        last30Days: recentVendors,
        growthRate: totalVendors > 0 
          ? ((recentVendors / totalVendors) * 100).toFixed(1)
          : "0"
      },
      revenue: {
        totalGmv,
        monthlyGmv,
        averageOrderValue,
        estimatedCommission: totalGmv * 0.12 // Assuming 12% average
      }
    }

    return NextResponse.json({ analytics })
  } catch (error) {
    console.error("Error calculating analytics:", error)
    return NextResponse.json(
      { error: "Failed to calculate analytics" },
      { status: 500 }
    )
  }
}
