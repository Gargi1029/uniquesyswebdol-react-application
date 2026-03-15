import { NextResponse } from "next/server"
import { randomUUID } from "crypto"
import {
  getApplications,
  getOnboardingRecords,
  getVendors,
  saveApplications,
  saveOnboardingRecords,
  saveVendors,
} from "@/lib/marketplace-store"
import { inviteExternalUser } from "@/lib/entra"
import { VendorApplication, VendorRecord } from "@/lib/marketplace-types"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      businessName,
      taxId,
      businessLicense,
      niche,
      contactName,
      contactEmail,
      sendInvite,
    } = body

    if (!businessName || !taxId || !businessLicense || !niche || !contactName || !contactEmail) {
      return NextResponse.json({ error: "Missing required application fields" }, { status: 400 })
    }

    const now = new Date().toISOString()
    const vendorId = `vnd_${randomUUID()}`

    const vendors = await getVendors()
    const vendor: VendorRecord = {
      id: vendorId,
      name: businessName,
      contactEmail,
      status: "applied",
      kycStatus: "pending",
      onboardingStage: "application",
      createdAt: now,
      updatedAt: now,
    }

    vendors.push(vendor)
    await saveVendors(vendors)

    const applications = await getApplications()
    const application: VendorApplication = {
      id: `app_${randomUUID()}`,
      vendorId,
      businessName,
      taxId,
      businessLicense,
      niche,
      contactName,
      contactEmail,
      submittedAt: now,
      status: "submitted",
    }

    if (sendInvite) {
      const inviteResult = await inviteExternalUser(contactEmail)
      application.entraInviteStatus = inviteResult.success ? "invited" : "failed"
    }

    applications.push(application)
    await saveApplications(applications)

    const onboardingRecords = await getOnboardingRecords()
    onboardingRecords.push({
      vendorId,
      stage: "application",
      updatedAt: now,
    })
    await saveOnboardingRecords(onboardingRecords)

    return NextResponse.json({ vendor, application }, { status: 201 })
  } catch (error) {
    console.error("Vendor application error:", error)
    return NextResponse.json({ error: "Failed to submit application" }, { status: 500 })
  }
}
