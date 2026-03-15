"use client"

import { useCallback, useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { VendorDetailModal } from "@/components/admin/vendor-detail-modal"
import { CommissionPlanManager } from "@/components/admin/commission-plan-manager"
import { MarketplaceAnalytics } from "@/components/admin/marketplace-analytics"

interface VendorApplication {
  id: string
  vendorId: string
  businessName: string
  contactEmail: string
  niche: string
  submittedAt: string
  status: "submitted" | "reviewing" | "approved" | "rejected"
}

interface VendorRecord {
  id: string
  name: string
  contactEmail: string
  status: string
  kycStatus: string
  onboardingStage: string
  createdAt: string
}

interface MarketplaceMetrics {
  totalVendors: number
  activeVendors: number
  pendingApplications: number
  pendingKyc: number
  pendingAudits: number
  totalGmv: number
  monthlyGmv: number
}

export default function SuperAdminDashboard() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [applications, setApplications] = useState<VendorApplication[]>([])
  const [vendors, setVendors] = useState<VendorRecord[]>([])
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null)
  const [showVendorModal, setShowVendorModal] = useState(false)
  const [metrics, setMetrics] = useState<MarketplaceMetrics>({
    totalVendors: 0,
    activeVendors: 0,
    pendingApplications: 0,
    pendingKyc: 0,
    pendingAudits: 0,
    totalGmv: 0,
    monthlyGmv: 0
  })

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      
      // Fetch vendors
      const vendorRes = await fetch("/api/marketplace/vendors")
      const vendorData = await vendorRes.json()
      const allVendors = vendorData.vendors || []
      setVendors(allVendors)

      // Calculate metrics
      const activeCount = allVendors.filter((v: VendorRecord) => v.status === "active").length
      const kycPending = allVendors.filter((v: VendorRecord) => v.kycStatus === "pending").length
      const auditPending = allVendors.filter((v: VendorRecord) => v.onboardingStage === "quality_audit").length
      
      setMetrics({
        totalVendors: allVendors.length,
        activeVendors: activeCount,
        pendingApplications: allVendors.filter((v: VendorRecord) => v.status === "applied").length,
        pendingKyc: kycPending,
        pendingAudits: auditPending,
        totalGmv: 0, // TODO: connect to orders when ready
        monthlyGmv: 0
      })

      // Mock applications - would fetch from API in production
      const pendingApps = allVendors
        .filter((v: VendorRecord) => v.status === "applied")
        .map((v: VendorRecord) => ({
          id: `app-${v.id}`,
          vendorId: v.id,
          businessName: v.name,
          contactEmail: v.contactEmail,
          niche: "General",
          submittedAt: v.createdAt,
          status: "submitted" as const
        }))
      setApplications(pendingApps)
      
    } catch (error) {
      console.error("Failed to load dashboard data:", error)
      toast({
        title: "Error",
        description: "Failed to load marketplace data",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  async function handleApproveVendor(vendorId: string) {
    try {
      const res = await fetch(`/api/marketplace/vendors/${vendorId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "kyc_pending", stage: "kyc" })
      })

      if (!res.ok) throw new Error("Failed to approve")

      toast({
        title: "Vendor Approved",
        description: "Vendor moved to KYC stage"
      })
      
      loadDashboardData()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to approve vendor",
        variant: "destructive"
      })
    }
  }

  async function handleRejectVendor(vendorId: string) {
    try {
      const res = await fetch(`/api/marketplace/vendors/${vendorId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "rejected", stage: "application" })
      })

      if (!res.ok) throw new Error("Failed to reject")

      toast({
        title: "Vendor Rejected",
        description: "Application has been declined"
      })
      
      loadDashboardData()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reject vendor",
        variant: "destructive"
      })
    }
  }

  function getStatusBadge(status: string) {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      applied: "secondary",
      active: "default",
      rejected: "destructive",
      suspended: "destructive"
    }
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>
  }

  return (
    <div className="min-h-screen bg-white p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Super-Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">Marketplace control plane - governance, approval, and analytics.</p>
      </div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border border-border shadow-none">
          <CardHeader className="pb-3">
            <CardDescription className="text-xs">Total Vendors</CardDescription>
            <CardTitle className="text-2xl">{metrics.totalVendors}</CardTitle>
          </CardHeader>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="pb-3">
            <CardDescription className="text-xs">Active Vendors</CardDescription>
            <CardTitle className="text-2xl">{metrics.activeVendors}</CardTitle>
          </CardHeader>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="pb-3">
            <CardDescription className="text-xs">Pending Applications</CardDescription>
            <CardTitle className="text-2xl">{metrics.pendingApplications}</CardTitle>
          </CardHeader>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="pb-3">
            <CardDescription className="text-xs">Pending KYC</CardDescription>
            <CardTitle className="text-2xl">{metrics.pendingKyc}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="applications" className="w-full">
        <TabsList>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="applications">Vendor Applications</TabsTrigger>
          <TabsTrigger value="vendors">All Vendors</TabsTrigger>
          <TabsTrigger value="commission">Commission Plans</TabsTrigger>
          <TabsTrigger value="disputes">Disputes</TabsTrigger>
        </TabsList>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <MarketplaceAnalytics />
        </TabsContent>
        <TabsContent value="applications">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Pending Vendor Applications</CardTitle>
              <CardDescription>Review and approve new vendor registrations</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-sm text-muted-foreground">Loading applications...</p>
              ) : applications.length === 0 ? (
                <p className="text-sm text-muted-foreground">No pending applications</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Business Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Niche</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {applications.map((app) => (
                      <TableRow 
                        key={app.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => {
                          setSelectedVendorId(app.vendorId)
                          setShowVendorModal(true)
                        }}
                      >
                        <TableCell className="font-medium">{app.businessName}</TableCell>
                        <TableCell>{app.contactEmail}</TableCell>
                        <TableCell>{app.niche}</TableCell>
                        <TableCell className="text-sm">
                          {new Date(app.submittedAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>{getStatusBadge(app.status)}</TableCell>
                        <TableCell className="text-right space-x-2" onClick={(e) => e.stopPropagation()}>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8"
                            onClick={() => handleApproveVendor(app.vendorId)}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="h-8"
                            onClick={() => handleRejectVendor(app.vendorId)}
                          >
                            Reject
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* All Vendors Tab */}
        <TabsContent value="vendors">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">All Vendors</CardTitle>
              <CardDescription>Overview of all vendor accounts</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-sm text-muted-foreground">Loading vendors...</p>
              ) : vendors.length === 0 ? (
                <p className="text-sm text-muted-foreground">No vendors registered</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Business Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>KYC</TableHead>
                      <TableHead>Stage</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vendors.map((vendor) => (
                      <TableRow 
                        key={vendor.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => {
                          setSelectedVendorId(vendor.id)
                          setShowVendorModal(true)
                        }}
                      >
                        <TableCell className="font-medium">{vendor.name}</TableCell>
                        <TableCell>{vendor.contactEmail}</TableCell>
                        <TableCell>{getStatusBadge(vendor.status)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {vendor.kycStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {vendor.onboardingStage}
                        </TableCell>
                        <TableCell className="text-sm">
                          {new Date(vendor.createdAt).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Commission Plans Tab */}
        <TabsContent value="commission">
          <Card className="border border-border shadow-none">
            <CardContent className="pt-6">
              <CommissionPlanManager />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Disputes Tab */}
        <TabsContent value="disputes">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Dispute Queue</CardTitle>
              <CardDescription>Pending vendor disputes and escalations</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">No active disputes</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Vendor Detail Modal */}
      {selectedVendorId && (
        <VendorDetailModal
          vendorId={selectedVendorId}
          isOpen={showVendorModal}
          onClose={() => {
            setShowVendorModal(false)
            setSelectedVendorId(null)
          }}
          onUpdate={loadDashboardData}
        />
      )}
    </div>
  )
}
