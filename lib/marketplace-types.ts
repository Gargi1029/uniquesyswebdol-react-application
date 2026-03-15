export type VendorStatus = "applied" | "kyc_pending" | "agreement_pending" | "setup_pending" | "inventory_pending" | "audit_pending" | "active" | "rejected" | "suspended"

export type KycStatus = "not_started" | "pending" | "approved" | "rejected"

export type OnboardingStage =
  | "application"
  | "kyc"
  | "agreement"
  | "store_setup"
  | "inventory"
  | "quality_audit"
  | "active"

export interface VendorRecord {
  id: string
  name: string
  contactEmail: string
  status: VendorStatus
  kycStatus: KycStatus
  onboardingStage: OnboardingStage
  commissionPlanId?: string
  createdAt: string
  updatedAt: string
}

export interface VendorApplication {
  id: string
  vendorId: string
  businessName: string
  taxId: string
  businessLicense: string
  niche: string
  contactName: string
  contactEmail: string
  submittedAt: string
  status: "submitted" | "reviewing" | "approved" | "rejected"
  notes?: string
  entraInviteStatus?: "pending" | "invited" | "failed"
}

export interface VendorOnboardingRecord {
  vendorId: string
  stage: OnboardingStage
  agreementAcceptedAt?: string
  agreementVersion?: string
  storeSetupCompletedAt?: string
  inventorySyncedAt?: string
  qualityAuditStatus?: "pending" | "approved" | "rejected"
  firstListingIds?: string[]
  updatedAt: string
}

export interface VendorProfile {
  vendorId: string
  storefrontName: string
  logoUrl?: string
  bannerUrl?: string
  about?: string
  updatedAt: string
}

export interface VendorInventorySync {
  id: string
  vendorId: string
  method: "csv" | "api" | "manual"
  itemsCount: number
  syncedAt: string
}

export interface QualityAuditRecord {
  id: string
  vendorId: string
  status: "pending" | "approved" | "rejected"
  sampleProductIds: string[]
  notes?: string
  auditedAt: string
}

export interface CommissionPlan {
  id: string
  name: string
  monthlyPrice: number
  commissionRate: number
  listingFee: number
  productLimit: number | null
  features: string[]
}

export interface VendorSubscription {
  id: string
  vendorId: string
  planId: string
  status: "active" | "paused" | "cancelled"
  startedAt: string
  renewedAt?: string
}
