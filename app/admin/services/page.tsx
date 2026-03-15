"use client"

import { useCallback, useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Plus,
  Edit,
  Trash2,
  Wrench,
  Save
} from "lucide-react"

interface Service {
  id: string
  title: string
  description: string
  features: string[]
  icon?: string
  active: boolean
  createdAt: string
  updatedAt: string
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingService, setEditingService] = useState<Service | null>(null)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null)

  const showMessage = useCallback((type: "success" | "error", text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }, [])

  const loadServices = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/services")
      if (response.ok) {
        const data = await response.json()
        setServices(data)
      }
    } catch (error) {
      showMessage("error", "Failed to load services")
    } finally {
      setLoading(false)
    }
  }, [showMessage])

  useEffect(() => {
    loadServices()
  }, [loadServices])

  const handleSave = async (service: Service) => {
    setSaving(true)
    try {
      const isNew = !services.find(s => s.id === service.id)
      const response = await fetch("/api/admin/services", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(service)
      })

      if (response.ok) {
        showMessage("success", isNew ? "Service added successfully" : "Service updated successfully")
        await loadServices()
        setEditingService(null)
        setShowAddDialog(false)
      } else {
        showMessage("error", "Failed to save service")
      }
    } catch (error) {
      showMessage("error", "Failed to save service")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this service?")) return

    try {
      const response = await fetch(`/api/admin/services?id=${id}`, {
        method: "DELETE"
      })

      if (response.ok) {
        showMessage("success", "Service deleted successfully")
        await loadServices()
      } else {
        showMessage("error", "Failed to delete service")
      }
    } catch (error) {
      showMessage("error", "Failed to delete service")
    }
  }

  const ServiceEditor = ({ service, onSave, onCancel }: {
    service: Service
    onSave: (service: Service) => void
    onCancel: () => void
  }) => {
    const [formData, setFormData] = useState(service)
    const [newFeature, setNewFeature] = useState("")

    const addFeature = () => {
      if (newFeature.trim()) {
        setFormData({
          ...formData,
          features: [...formData.features, newFeature.trim()]
        })
        setNewFeature("")
      }
    }

    const removeFeature = (index: number) => {
      setFormData({
        ...formData,
        features: formData.features.filter((_, i) => i !== index)
      })
    }

    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title">Service Title *</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., RF/Microwave Solutions"
            required
            className="h-9 text-sm"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description *</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe the service..."
            rows={4}
            required
            className="min-h-[120px] text-sm"
          />
        </div>

        <div>
          <Label>Features</Label>
          <div className="flex gap-2 mt-2">
            <Input
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              placeholder="Add a feature..."
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  addFeature()
                }
              }}
              className="h-9 text-sm"
            />
            <Button type="button" onClick={addFeature} variant="outline" size="icon" className="h-9 w-9">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.features.map((feature, index) => (
              <Badge key={index} variant="secondary">
                {feature}
                <button
                  type="button"
                  onClick={() => removeFeature(index)}
                  className="ml-2 hover:text-destructive"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="active"
            checked={formData.active}
            onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
            className="h-4 w-4 rounded border-gray-300"
          />
          <Label htmlFor="active">Active (Visible on website)</Label>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel} size="sm" className="h-9">
            Cancel
          </Button>
          <Button onClick={() => onSave(formData)} disabled={saving} size="sm" className="h-9 bg-black text-white hover:bg-gray-800">
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Service
              </>
            )}
          </Button>
        </DialogFooter>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading services...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted/30">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Services Management</h1>
              <p className="text-sm text-muted-foreground">
                Manage RF/Microwave solution descriptions and features
              </p>
            </div>
          </div>
          <Button onClick={() => setShowAddDialog(true)} size="sm" className="bg-black text-white hover:bg-gray-800">
            <Plus className="mr-2 h-4 w-4" />
            Add Service
          </Button>
        </div>
      </div>

      {/* Status Message */}
      {message && (
        <Alert className={`mb-6 ${message.type === "success" ? "border-green-500 bg-green-50" : "border-red-500 bg-red-50"}`}>
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          ) : (
            <XCircle className="h-4 w-4 text-red-600" />
          )}
          <AlertDescription className={message.type === "success" ? "text-green-900" : "text-red-900"}>
            {message.text}
          </AlertDescription>
        </Alert>
      )}

      {/* Services Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <Card key={service.id} className={`border ${service.active ? "border-border" : "border-border/60 opacity-70"} shadow-none`}>
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    {service.title}
                    {service.active && (
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Active</Badge>
                    )}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    {service.description}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {service.features.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold mb-2">Features:</h4>
                  <ul className="text-sm space-y-1">
                    {service.features.slice(0, 3).map((feature, index) => (
                      <li key={index} className="text-muted-foreground">• {feature}</li>
                    ))}
                    {service.features.length > 3 && (
                      <li className="text-muted-foreground italic">...and {service.features.length - 3} more</li>
                    )}
                  </ul>
                </div>
              )}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9"
                  onClick={() => setEditingService(service)}
                >
                  <Edit className="h-3 w-3 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 text-red-600 hover:bg-red-50"
                  onClick={() => handleDelete(service.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingService} onOpenChange={() => setEditingService(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Service</DialogTitle>
            <DialogDescription>
              Make changes to the service details
            </DialogDescription>
          </DialogHeader>
          {editingService && (
            <ServiceEditor
              service={editingService}
              onSave={handleSave}
              onCancel={() => setEditingService(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Add Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Service</DialogTitle>
            <DialogDescription>
              Create a new RF/Microwave service offering
            </DialogDescription>
          </DialogHeader>
          <ServiceEditor
            service={{
              id: `service-${Date.now()}`,
              title: "",
              description: "",
              features: [],
              active: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }}
            onSave={handleSave}
            onCancel={() => setShowAddDialog(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
