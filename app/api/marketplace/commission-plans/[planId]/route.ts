import { NextRequest, NextResponse } from "next/server"
import { getCommissionPlans, saveCommissionPlans } from "@/lib/marketplace-store"

export async function PATCH(
  req: NextRequest,
  { params }: { params: { planId: string } }
) {
  try {
    const planId = params.planId
    const body = await req.json()

    const plans = await getCommissionPlans()
    const planIndex = plans.findIndex((p) => p.id === planId)

    if (planIndex === -1) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 })
    }

    // Update plan
    const updatedPlan = {
      ...plans[planIndex],
      ...body,
      updatedAt: new Date().toISOString()
    }

    // If this plan is being set as default, unset others
    if (updatedPlan.isDefault) {
      plans.forEach((p) => {
        if (p.id !== planId) p.isDefault = false
      })
    }

    plans[planIndex] = updatedPlan
    await saveCommissionPlans(plans)

    return NextResponse.json({ plan: updatedPlan })
  } catch (error) {
    console.error("Error updating commission plan:", error)
    return NextResponse.json(
      { error: "Failed to update commission plan" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { planId: string } }
) {
  try {
    const planId = params.planId
    const plans = await getCommissionPlans()
    const filtered = plans.filter((p) => p.id !== planId)

    if (filtered.length === plans.length) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 })
    }

    await saveCommissionPlans(filtered)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting commission plan:", error)
    return NextResponse.json(
      { error: "Failed to delete commission plan" },
      { status: 500 }
    )
  }
}
