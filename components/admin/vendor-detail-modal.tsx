"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

interface VendorDetailModalProps {
  vendorId: string
  isOpen: boolean
  onClose: () => void
  onUpdate?: () => void
}

interface VendorDetails {
  id: string
  name: string
  contactEmail: string
  status: string
  kycStatus: string
  onboardingStage: string
  createdAt: string
  updatedAt: string
}

export function VendorDetailModal({ vendorId, isOpen, onClose, onUpdate }: VendorDetailModalProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [vendor, setVendor] = useState<VendorDetails | null>(null)

  async function loadVendorDetails() {
    try {
      setLoading(true)
      const res = await fetch(`/api/marketplace/vendors?vendorId=${vendorId}`)
      const data = await res.json()
      if (data.vendors && data.vendors[0]) {
        setVendor(data.vendors[0])
      }
    } catch (error) {
      console.error("Failed to load vendor:", error)
      toast({
        title: "Error",
        description: "Failed to load vendor details",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  async function handleApproveKyc() {
    try {
      const res = await fetch(`/api/marketplace/vendors/${vendorId}/kyc`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kycStatus: "approved" })
      })

      if (!res.ok) throw new Error("Failed to approve KYC")

      toast({
        title: "KYC Approved",
        description: "Vendor moved to agreement stage"
      })

      loadVendorDetails()
      onUpdate?.()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to approve KYC",
        variant: "destructive"
      })
    }
  }

  async function handleRejectKyc() {
    try {
      const res = await fetch(`/api/marketplace/vendors/${vendorId}/kyc`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kycStatus: "rejected" })
      })

      if (!res.ok) throw new Error("Failed to reject KYC")

      toast({
        title: "KYC Rejected",
        description: "Vendor application declined"
      })

      loadVendorDetails()
      onUpdate?.()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reject KYC",
        variant: "destructive"
      })
    }
  }

  // Load vendor data when modal opens
  useState(() => {
    if (isOpen && vendorId) {
      loadVendorDetails()
    }
  })

  if (!vendor && !loading) return null

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Vendor Details</DialogTitle>
          <DialogDescription>
            Complete vendor information and onboarding status
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <p className="text-sm text-muted-foreground py-8">Loading vendor details...</p>
        ) : vendor ? (
          <div className="space-y-6">
            {/* Status Overview */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg">{vendor.name}</h3>
                <p className="text-sm text-muted-foreground">{vendor.contactEmail}</p>
              </div>
              <div className="flex gap-2">
                <Badge>{vendor.status}</Badge>
                <Badge variant="outline">{vendor.kycStatus}</Badge>
              </div>
            </div>

            {/* Tabs for different sections */}
            <Tabs defaultValue="overview" className="w-full">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <Card className="border border-border shadow-none">
                  <CardHeader>
                    <CardTitle className="text-base">Onboarding Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Current Stage:</span>
                        <Badge variant="outline">{vendor.onboardingStage}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Account Status:</span>
                        <Badge>{vendor.status}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">KYC Status:</span>
                        <Badge variant="outline">{vendor.kycStatus}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border border-border shadow-none">
                  <CardHeader>
                    <CardTitle className="text-base">Timeline</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Created:</span>
                        <span>{new Date(vendor.createdAt).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Last Updated:</span>
                        <span>{new Date(vendor.updatedAt).toLocaleString()}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* KYC Actions */}
                {vendor.kycStatus === "pending" && (
                  <Card className="border border-border shadow-none">
                    <CardHeader>
                      <CardTitle className="text-base">KYC Review</CardTitle>
                      <CardDescription>Review and approve vendor identity verification</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-3">
                        <Button
                          variant="outline"
                          className="h-9"
                          onClick={handleApproveKyc}
                        >
                          Approve KYC
                        </Button>
                        <Button
                          variant="destructive"
                          className="h-9"
                          onClick={handleRejectKyc}
                        >
                          Reject KYC
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="documents">
                <Card className="border border-border shadow-none">
                  <CardHeader>
                    <CardTitle className="text-base">Submitted Documents</CardTitle>
                    <CardDescription>Business licenses, tax documents, and certifications</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Document management coming soon
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="history">
                <Card className="border border-border shadow-none">
                  <CardHeader>
                    <CardTitle className="text-base">Activity History</CardTitle>
                    <CardDescription>Audit log of all vendor actions and status changes</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Activity history coming soon
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
