"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Save, Plus, Trash2, Mail, Phone, MapPin } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ContactInfo {
  phone: string
  tollFree: string
  fax: string
  email: string
  salesEmail: string
  supportEmail: string
  address: {
    street: string
    unit: string
    city: string
    state: string
    postalCode: string
    country: string
  }
  businessHours: {
    weekdays: string
    saturday: string
    sunday: string
  }
  social: {
    linkedin: string
    twitter: string
    facebook: string
  }
}

export default function ContactAdminPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [data, setData] = useState<ContactInfo>({
    phone: "",
    tollFree: "",
    fax: "",
    email: "",
    salesEmail: "",
    supportEmail: "",
    address: {
      street: "",
      unit: "",
      city: "",
      state: "",
      postalCode: "",
      country: ""
    },
    businessHours: {
      weekdays: "",
      saturday: "",
      sunday: ""
    },
    social: {
      linkedin: "",
      twitter: "",
      facebook: ""
    }
  })

  const loadData = useCallback(async () => {
    try {
      const response = await fetch('/data/site-config.json')
      const config = await response.json()
      setData({
        ...config.contact,
        social: config.social
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load contact data",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadData()
  }, [loadData])

  const saveData = async () => {
    setSaving(true)
    try {
      const response = await fetch('/api/admin/update-contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Contact information updated successfully"
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save contact information",
        variant: "destructive"
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 bg-white min-h-screen p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Contact Information</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your contact details and business hours</p>
        </div>
        <Button
          size="sm"
          onClick={saveData}
          disabled={saving}
          className="bg-black hover:bg-gray-800 text-white"
        >
          <Save className="w-4 h-4 mr-2" />
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Details */}
        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              <CardTitle className="text-base">Contact Details</CardTitle>
            </div>
            <CardDescription>Phone numbers and email addresses</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                value={data.phone}
                onChange={(e) => setData({ ...data, phone: e.target.value })}
                placeholder="705-726-7577"
                className="h-9 bg-white text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Toll Free</Label>
              <Input
                value={data.tollFree}
                onChange={(e) => setData({ ...data, tollFree: e.target.value })}
                placeholder="1-877-669-8533"
                className="h-9 bg-white text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Fax</Label>
              <Input
                value={data.fax}
                onChange={(e) => setData({ ...data, fax: e.target.value })}
                placeholder="705-726-7578"
                className="h-9 bg-white text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>General Email</Label>
              <Input
                value={data.email}
                onChange={(e) => setData({ ...data, email: e.target.value })}
                placeholder="info@company.com"
                className="h-9 bg-white text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Sales Email</Label>
              <Input
                value={data.salesEmail}
                onChange={(e) => setData({ ...data, salesEmail: e.target.value })}
                placeholder="sales@company.com"
                className="h-9 bg-white text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Support Email</Label>
              <Input
                value={data.supportEmail}
                onChange={(e) => setData({ ...data, supportEmail: e.target.value })}
                placeholder="support@company.com"
                className="h-9 bg-white text-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <CardTitle className="text-base">Business Address</CardTitle>
            </div>
            <CardDescription>Physical location details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Street Address</Label>
              <Input
                value={data.address.street}
                onChange={(e) => setData({
                  ...data,
                  address: { ...data.address, street: e.target.value }
                })}
                placeholder="230 Bayview Drive"
                className="h-9 bg-white text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Unit/Suite</Label>
              <Input
                value={data.address.unit}
                onChange={(e) => setData({
                  ...data,
                  address: { ...data.address, unit: e.target.value }
                })}
                placeholder="Unit 16"
                className="h-9 bg-white text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>City</Label>
                <Input
                  value={data.address.city}
                  onChange={(e) => setData({
                    ...data,
                    address: { ...data.address, city: e.target.value }
                  })}
                  placeholder="Barrie"
                  className="h-9 bg-white text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label>State/Province</Label>
                <Input
                  value={data.address.state}
                  onChange={(e) => setData({
                    ...data,
                    address: { ...data.address, state: e.target.value }
                  })}
                  placeholder="ON"
                  className="h-9 bg-white text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Postal Code</Label>
                <Input
                  value={data.address.postalCode}
                  onChange={(e) => setData({
                    ...data,
                    address: { ...data.address, postalCode: e.target.value }
                  })}
                  placeholder="L4N 4Y8"
                  className="h-9 bg-white text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label>Country</Label>
                <Input
                  value={data.address.country}
                  onChange={(e) => setData({
                    ...data,
                    address: { ...data.address, country: e.target.value }
                  })}
                  placeholder="Canada"
                  className="h-9 bg-white text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Business Hours */}
        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Business Hours</CardTitle>
            <CardDescription>Operating hours for customer service</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Weekdays</Label>
              <Input
                value={data.businessHours.weekdays}
                onChange={(e) => setData({
                  ...data,
                  businessHours: { ...data.businessHours, weekdays: e.target.value }
                })}
                placeholder="8:00 AM - 5:00 PM EST"
                className="h-9 bg-white text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Saturday</Label>
              <Input
                value={data.businessHours.saturday}
                onChange={(e) => setData({
                  ...data,
                  businessHours: { ...data.businessHours, saturday: e.target.value }
                })}
                placeholder="Closed"
                className="h-9 bg-white text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Sunday</Label>
              <Input
                value={data.businessHours.sunday}
                onChange={(e) => setData({
                  ...data,
                  businessHours: { ...data.businessHours, sunday: e.target.value }
                })}
                placeholder="Closed"
                className="h-9 bg-white text-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Social Media */}
        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Social Media</CardTitle>
            <CardDescription>Social media profiles and links</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>LinkedIn</Label>
              <Input
                value={data.social.linkedin}
                onChange={(e) => setData({
                  ...data,
                  social: { ...data.social, linkedin: e.target.value }
                })}
                placeholder="https://linkedin.com/company/..."
                className="h-9 bg-white text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Twitter</Label>
              <Input
                value={data.social.twitter}
                onChange={(e) => setData({
                  ...data,
                  social: { ...data.social, twitter: e.target.value }
                })}
                placeholder="https://twitter.com/..."
                className="h-9 bg-white text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Facebook</Label>
              <Input
                value={data.social.facebook}
                onChange={(e) => setData({
                  ...data,
                  social: { ...data.social, facebook: e.target.value }
                })}
                placeholder="https://facebook.com/..."
                className="h-9 bg-white text-sm"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
