import { NextRequest, NextResponse } from "next/server"
import { randomUUID } from "crypto"
import {
  getApplications,
  getOnboardingRecords,
  getVendors,
  saveApplications,
  saveOnboardingRecords,
  saveVendors,
} from "@/lib/marketplace-store"
import { VendorRecord, VendorStatus } from "@/lib/marketplace-types"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")

  const vendors = await getVendors()
  const filtered = status ? vendors.filter((vendor) => vendor.status === status) : vendors

  return NextResponse.json(filtered)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, contactEmail, commissionPlanId, status, applicationId } = body

    if (!name || !contactEmail) {
      return NextResponse.json({ error: "Name and contactEmail are required" }, { status: 400 })
    }

    const now = new Date().toISOString()
    const vendorStatus: VendorStatus = status || "applied"

    const vendors = await getVendors()
    const newVendor: VendorRecord = {
      id: `vnd_${randomUUID()}`,
      name,
      contactEmail,
      status: vendorStatus,
      kycStatus: "not_started",
      onboardingStage: "application",
      commissionPlanId,
      createdAt: now,
      updatedAt: now,
    }

    vendors.push(newVendor)
    await saveVendors(vendors)

    const onboardingRecords = await getOnboardingRecords()
    onboardingRecords.push({
      vendorId: newVendor.id,
      stage: "application",
      updatedAt: now,
    })
    await saveOnboardingRecords(onboardingRecords)

    if (applicationId) {
      const applications = await getApplications()
      const application = applications.find((item) => item.id === applicationId)
      if (application) {
        application.vendorId = newVendor.id
        application.status = "reviewing"
        await saveApplications(applications)
      }
    }

    return NextResponse.json(newVendor, { status: 201 })
  } catch (error) {
    console.error("Vendor create error:", error)
    return NextResponse.json({ error: "Failed to create vendor" }, { status: 500 })
  }
}
