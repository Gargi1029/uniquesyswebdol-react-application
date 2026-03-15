import { NextRequest, NextResponse } from "next/server"
import { getCommissionPlans, saveCommissionPlans } from "@/lib/marketplace-store"
import { CommissionPlan } from "@/lib/marketplace-types"

export async function GET() {
  try {
    const plans = await getCommissionPlans()
    return NextResponse.json({ plans })
  } catch (error) {
    console.error("Error fetching commission plans:", error)
    return NextResponse.json(
      { error: "Failed to fetch commission plans" },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, commissionRate, subscriptionFee, listingFee, isDefault } = body

    if (!name || commissionRate == null) {
      return NextResponse.json(
        { error: "name and commissionRate are required" },
        { status: 400 }
      )
    }

    const plans = await getCommissionPlans()

    const newPlan: CommissionPlan = {
      id: `plan-${Date.now()}`,
      name,
      commissionRate: Number(commissionRate),
      subscriptionFee: subscriptionFee ? Number(subscriptionFee) : undefined,
      listingFee: listingFee ? Number(listingFee) : undefined,
      isDefault: isDefault || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // If this plan is default, unset default on others
    if (newPlan.isDefault) {
      plans.forEach((p) => (p.isDefault = false))
    }

    plans.push(newPlan)
    await saveCommissionPlans(plans)

    return NextResponse.json({ plan: newPlan }, { status: 201 })
  } catch (error) {
    console.error("Error creating commission plan:", error)
    return NextResponse.json(
      { error: "Failed to create commission plan" },
      { status: 500 }
    )
  }
}
