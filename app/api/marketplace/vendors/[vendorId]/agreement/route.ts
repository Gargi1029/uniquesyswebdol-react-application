import { NextRequest, NextResponse } from "next/server"
import { getOnboardingRecords, getVendors, saveOnboardingRecords, saveVendors } from "@/lib/marketplace-store"
import { OnboardingStage, VendorStatus } from "@/lib/marketplace-types"

export async function POST(request: NextRequest, context: { params: { vendorId: string } }) {
  try {
    const { vendorId } = context.params
    const body = await request.json()
    const { agreementVersion, acceptedBy } = body

    if (!agreementVersion || !acceptedBy) {
      return NextResponse.json({ error: "agreementVersion and acceptedBy are required" }, { status: 400 })
    }

    const vendors = await getVendors()
    const vendor = vendors.find((item) => item.id === vendorId)

    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 })
    }

    const now = new Date().toISOString()
    vendor.status = "setup_pending" as VendorStatus
    vendor.onboardingStage = "store_setup" as OnboardingStage
    vendor.updatedAt = now
    await saveVendors(vendors)

    const onboardingRecords = await getOnboardingRecords()
    const record = onboardingRecords.find((item) => item.vendorId === vendorId)
    if (record) {
      record.stage = "store_setup"
      record.agreementAcceptedAt = now
      record.agreementVersion = agreementVersion
      record.updatedAt = now
      await saveOnboardingRecords(onboardingRecords)
    }

    return NextResponse.json({ vendor, acceptedBy })
  } catch (error) {
    console.error("Vendor agreement error:", error)
    return NextResponse.json({ error: "Failed to record agreement" }, { status: 500 })
  }
}
