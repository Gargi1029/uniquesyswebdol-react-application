import { NextRequest, NextResponse } from "next/server"
import { getOnboardingRecords, getVendors, saveOnboardingRecords, saveVendors } from "@/lib/marketplace-store"
import { KycStatus, OnboardingStage, VendorStatus } from "@/lib/marketplace-types"

export async function POST(request: NextRequest, context: { params: { vendorId: string } }) {
  try {
    const { vendorId } = context.params
    const body = await request.json()
    const { status, referenceId } = body

    if (!status) {
      return NextResponse.json({ error: "status is required" }, { status: 400 })
    }

    const vendors = await getVendors()
    const vendor = vendors.find((item) => item.id === vendorId)

    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 })
    }

    const now = new Date().toISOString()
    const kycStatus = status as KycStatus

    vendor.kycStatus = kycStatus
    vendor.updatedAt = now

    if (kycStatus === "approved") {
      vendor.status = "agreement_pending" as VendorStatus
      vendor.onboardingStage = "agreement" as OnboardingStage
    }

    if (kycStatus === "rejected") {
      vendor.status = "rejected" as VendorStatus
    }

    await saveVendors(vendors)

    const onboardingRecords = await getOnboardingRecords()
    const record = onboardingRecords.find((item) => item.vendorId === vendorId)
    if (record) {
      if (kycStatus === "approved") {
        record.stage = "agreement"
      }
      record.updatedAt = now
      await saveOnboardingRecords(onboardingRecords)
    }

    return NextResponse.json({ vendor, referenceId })
  } catch (error) {
    console.error("Vendor KYC error:", error)
    return NextResponse.json({ error: "Failed to update KYC status" }, { status: 500 })
  }
}
