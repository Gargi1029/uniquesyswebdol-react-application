"use client"

import { useCallback, useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

interface CommissionPlan {
  id: string
  name: string
  commissionRate: number
  subscriptionFee?: number
  listingFee?: number
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

export function CommissionPlanManager() {
  const { toast } = useToast()
  const [plans, setPlans] = useState<CommissionPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    commissionRate: "",
    subscriptionFee: "",
    listingFee: "",
    isDefault: false
  })

  const loadPlans = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/marketplace/commission-plans")
      const data = await res.json()
      setPlans(data.plans || [])
    } catch (error) {
      console.error("Failed to load plans:", error)
      toast({
        title: "Error",
        description: "Failed to load commission plans",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadPlans()
  }, [loadPlans])

  async function handleCreatePlan() {
    try {
      const res = await fetch("/api/marketplace/commission-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          commissionRate: parseFloat(formData.commissionRate),
          subscriptionFee: formData.subscriptionFee ? parseFloat(formData.subscriptionFee) : undefined,
          listingFee: formData.listingFee ? parseFloat(formData.listingFee) : undefined,
          isDefault: formData.isDefault
        })
      })

      if (!res.ok) throw new Error("Failed to create plan")

      toast({
        title: "Plan Created",
        description: "Commission plan has been created successfully"
      })

      setShowCreateModal(false)
      setFormData({ name: "", commissionRate: "", subscriptionFee: "", listingFee: "", isDefault: false })
      loadPlans()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create commission plan",
        variant: "destructive"
      })
    }
  }

  async function handleDeletePlan(planId: string) {
    if (!confirm("Are you sure you want to delete this plan?")) return

    try {
      const res = await fetch(`/api/marketplace/commission-plans/${planId}`, {
        method: "DELETE"
      })

      if (!res.ok) throw new Error("Failed to delete plan")

      toast({
        title: "Plan Deleted",
        description: "Commission plan has been removed"
      })

      loadPlans()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete commission plan",
        variant: "destructive"
      })
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Commission Plans</h3>
          <p className="text-sm text-muted-foreground">Manage commission structures for vendors</p>
        </div>
        <Button
          variant="outline"
          className="h-9"
          onClick={() => setShowCreateModal(true)}
        >
          Create New Plan
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading plans...</p>
      ) : plans.length === 0 ? (
        <Card className="border border-border shadow-none">
          <CardContent className="py-8 text-center">
            <p className="text-sm text-muted-foreground">No commission plans configured</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <Card key={plan.id} className="border border-border shadow-none">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{plan.name}</CardTitle>
                  {plan.isDefault && <Badge variant="secondary">Default</Badge>}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{plan.commissionRate}%</p>
                  <p className="text-xs text-muted-foreground">Commission rate</p>
                </div>

                {plan.subscriptionFee && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Monthly Subscription:</span>{" "}
                    <span className="font-medium">${plan.subscriptionFee}</span>
                  </div>
                )}

                {plan.listingFee && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Listing Fee:</span>{" "}
                    <span className="font-medium">${plan.listingFee}</span>
                  </div>
                )}

                <div className="pt-2 border-t">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 text-destructive hover:text-destructive"
                    onClick={() => handleDeletePlan(plan.id)}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Plan Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Commission Plan</DialogTitle>
            <DialogDescription>
              Define a new commission structure for vendors
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="plan-name">Plan Name</Label>
              <Input
                id="plan-name"
                className="h-9"
                placeholder="e.g., Standard Plan"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="commission-rate">Commission Rate (%)</Label>
              <Input
                id="commission-rate"
                type="number"
                className="h-9"
                placeholder="12"
                step="0.1"
                min="0"
                max="100"
                value={formData.commissionRate}
                onChange={(e) => setFormData({ ...formData, commissionRate: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="subscription-fee">Monthly Subscription Fee (Optional)</Label>
              <Input
                id="subscription-fee"
                type="number"
                className="h-9"
                placeholder="49.99"
                step="0.01"
                min="0"
                value={formData.subscriptionFee}
                onChange={(e) => setFormData({ ...formData, subscriptionFee: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="listing-fee">Listing Fee (Optional)</Label>
              <Input
                id="listing-fee"
                type="number"
                className="h-9"
                placeholder="0.50"
                step="0.01"
                min="0"
                value={formData.listingFee}
                onChange={(e) => setFormData({ ...formData, listingFee: e.target.value })}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is-default"
                checked={formData.isDefault}
                onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
              />
              <Label htmlFor="is-default" className="cursor-pointer">
                Set as default plan for new vendors
              </Label>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                className="h-9 flex-1"
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="h-9 flex-1"
                onClick={handleCreatePlan}
                disabled={!formData.name || !formData.commissionRate}
              >
                Create Plan
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
