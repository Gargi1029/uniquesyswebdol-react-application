import fs from "fs/promises"
import path from "path"
import {
  CommissionPlan,
  QualityAuditRecord,
  VendorApplication,
  VendorInventorySync,
  VendorOnboardingRecord,
  VendorProfile,
  VendorRecord,
  VendorSubscription,
} from "@/lib/marketplace-types"

const MARKETPLACE_DIR = path.join(process.cwd(), "data", "marketplace")

async function ensureDir() {
  await fs.mkdir(MARKETPLACE_DIR, { recursive: true })
}

async function readJsonFile<T>(fileName: string, fallback: T): Promise<T> {
  await ensureDir()
  const filePath = path.join(MARKETPLACE_DIR, fileName)

  try {
    const content = await fs.readFile(filePath, "utf-8")
    return JSON.parse(content) as T
  } catch (error: any) {
    if (error?.code === "ENOENT") {
      await writeJsonFile(fileName, fallback)
      return fallback
    }
    throw error
  }
}

async function writeJsonFile<T>(fileName: string, data: T): Promise<void> {
  await ensureDir()
  const filePath = path.join(MARKETPLACE_DIR, fileName)
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8")
}

export async function getVendors(): Promise<VendorRecord[]> {
  return readJsonFile<VendorRecord[]>("vendors.json", [])
}

export async function saveVendors(vendors: VendorRecord[]): Promise<void> {
  return writeJsonFile("vendors.json", vendors)
}

export async function getApplications(): Promise<VendorApplication[]> {
  return readJsonFile<VendorApplication[]>("vendor-applications.json", [])
}

export async function saveApplications(applications: VendorApplication[]): Promise<void> {
  return writeJsonFile("vendor-applications.json", applications)
}

export async function getOnboardingRecords(): Promise<VendorOnboardingRecord[]> {
  return readJsonFile<VendorOnboardingRecord[]>("vendor-onboarding.json", [])
}

export async function saveOnboardingRecords(records: VendorOnboardingRecord[]): Promise<void> {
  return writeJsonFile("vendor-onboarding.json", records)
}

export async function getVendorProfiles(): Promise<VendorProfile[]> {
  return readJsonFile<VendorProfile[]>("vendor-profiles.json", [])
}

export async function saveVendorProfiles(profiles: VendorProfile[]): Promise<void> {
  return writeJsonFile("vendor-profiles.json", profiles)
}

export async function getInventorySyncs(): Promise<VendorInventorySync[]> {
  return readJsonFile<VendorInventorySync[]>("vendor-inventory-syncs.json", [])
}

export async function saveInventorySyncs(records: VendorInventorySync[]): Promise<void> {
  return writeJsonFile("vendor-inventory-syncs.json", records)
}

export async function getQualityAudits(): Promise<QualityAuditRecord[]> {
  return readJsonFile<QualityAuditRecord[]>("quality-audits.json", [])
}

export async function saveQualityAudits(records: QualityAuditRecord[]): Promise<void> {
  return writeJsonFile("quality-audits.json", records)
}

export async function getCommissionPlans(): Promise<CommissionPlan[]> {
  return readJsonFile<CommissionPlan[]>("commission-plans.json", [])
}

export async function saveCommissionPlans(plans: CommissionPlan[]): Promise<void> {
  return writeJsonFile("commission-plans.json", plans)
}

export async function getVendorSubscriptions(): Promise<VendorSubscription[]> {
  return readJsonFile<VendorSubscription[]>("vendor-subscriptions.json", [])
}

export async function saveVendorSubscriptions(subscriptions: VendorSubscription[]): Promise<void> {
  return writeJsonFile("vendor-subscriptions.json", subscriptions)
}
