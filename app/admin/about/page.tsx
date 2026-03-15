"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle2, XCircle, Loader2, Info, Plus, X } from "lucide-react"
import { useAdminForm } from "@/hooks/use-admin-form"

export default function AboutManagementPage() {
  // Use the reusable hook - eliminates 70% of state management code!
  const { data, setData, loading, saving, message, handleSave, fetchData } = useAdminForm({
    initialData: {
      companyName: "",
      tagline: "",
      description: "",
      history: "",
      mission: "",
      strengths: [],
      focusAreas: [],
      standards: [],
      certifications: []
    },
    endpoint: "/api/admin/about"
  })

  const [newStrength, setNewStrength] = useState("")
  const [newFocusArea, setNewFocusArea] = useState("")
  const [newStandard, setNewStandard] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const addItem = (field: string, value: string, setter: any) => {
    if (value.trim()) {
      setData({ ...data, [field]: [...data[field], value.trim()] })
      setter("")
    }
  }

  const removeItem = (field: string, index: number) => {
    setData({ ...data, [field]: data[field].filter((_: any, i: number) => i !== index) })
  }

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" style={{ color: '#00AEEF' }} />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted/30">
              <Info className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">About Page Management</h1>
              <p className="text-sm text-muted-foreground">Edit company information and about page content</p>
            </div>
          </div>
          <Button onClick={handleSave} disabled={saving} size="sm" className="bg-black text-white hover:bg-gray-800">
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Save Changes
          </Button>
        </div>
      </div>

      {message && (
        <Alert className={`mb-6 ${message.includes("success") ? "border-green-500 bg-green-50" : "border-red-500 bg-red-50"}`}>
          {message.includes("success") ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-6">
        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input
                value={data.companyName}
                onChange={(e) => setData({ ...data, companyName: e.target.value })}
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Tagline</Label>
              <Input
                value={data.tagline}
                onChange={(e) => setData({ ...data, tagline: e.target.value })}
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={data.description}
                onChange={(e) => setData({ ...data, description: e.target.value })}
                rows={4}
                className="min-h-[120px] text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Company History</Label>
              <Textarea
                value={data.history}
                onChange={(e) => setData({ ...data, history: e.target.value })}
                rows={4}
                className="min-h-[120px] text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label>Mission Statement</Label>
              <Textarea
                value={data.mission}
                onChange={(e) => setData({ ...data, mission: e.target.value })}
                rows={3}
                className="min-h-[96px] text-sm"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Strengths</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Add strength..."
                value={newStrength}
                onChange={(e) => setNewStrength(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addItem('strengths', newStrength, setNewStrength)}
                className="h-9 text-sm"
              />
              <Button onClick={() => addItem('strengths', newStrength, setNewStrength)} variant="outline" size="icon" className="h-9 w-9">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {data.strengths.map((item: string, i: number) => (
                <div key={i} className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/20 p-2">
                  <span className="flex-1 text-sm">{item}</span>
                  <Button variant="ghost" size="sm" onClick={() => removeItem('strengths', i)} className="h-8 w-8 p-0">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Focus Areas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Add focus area..."
                value={newFocusArea}
                onChange={(e) => setNewFocusArea(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addItem('focusAreas', newFocusArea, setNewFocusArea)}
                className="h-9 text-sm"
              />
              <Button onClick={() => addItem('focusAreas', newFocusArea, setNewFocusArea)} variant="outline" size="icon" className="h-9 w-9">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {data.focusAreas.map((item: string, i: number) => (
                <div key={i} className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/20 p-2">
                  <span className="flex-1 text-sm">{item}</span>
                  <Button variant="ghost" size="sm" onClick={() => removeItem('focusAreas', i)} className="h-8 w-8 p-0">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Standards & Certifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Add standard..."
                value={newStandard}
                onChange={(e) => setNewStandard(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addItem('standards', newStandard, setNewStandard)}
                className="h-9 text-sm"
              />
              <Button onClick={() => addItem('standards', newStandard, setNewStandard)} variant="outline" size="icon" className="h-9 w-9">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {data.standards.map((item: string, i: number) => (
                <div key={i} className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/20 p-2">
                  <span className="flex-1 text-sm">{item}</span>
                  <Button variant="ghost" size="sm" onClick={() => removeItem('standards', i)} className="h-8 w-8 p-0">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
