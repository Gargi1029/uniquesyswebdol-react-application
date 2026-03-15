import { NextRequest, NextResponse } from "next/server"
import { getOnboardingRecords, getVendors, saveOnboardingRecords, saveVendors } from "@/lib/marketplace-store"
import { OnboardingStage, VendorStatus } from "@/lib/marketplace-types"

export async function POST(request: NextRequest, context: { params: { vendorId: string } }) {
  try {
    const { vendorId } = context.params
    const body = await request.json()
    const { status, stage } = body

    if (!status && !stage) {
      return NextResponse.json({ error: "status or stage is required" }, { status: 400 })
    }

    const vendors = await getVendors()
    const vendor = vendors.find((item) => item.id === vendorId)

    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 })
    }

    const now = new Date().toISOString()

    if (status) {
      vendor.status = status as VendorStatus
    }

    if (stage) {
      vendor.onboardingStage = stage as OnboardingStage
    }

    vendor.updatedAt = now
    await saveVendors(vendors)

    const onboardingRecords = await getOnboardingRecords()
    const record = onboardingRecords.find((item) => item.vendorId === vendorId)
    if (record && stage) {
      record.stage = stage as OnboardingStage
      record.updatedAt = now
      await saveOnboardingRecords(onboardingRecords)
    }

    return NextResponse.json(vendor)
  } catch (error) {
    console.error("Vendor status update error:", error)
    return NextResponse.json({ error: "Failed to update vendor" }, { status: 500 })
  }
}
