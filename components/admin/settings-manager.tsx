'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Switch } from '@/components/ui/switch'
import { X } from 'lucide-react'

interface Settings {
  pricingEnabled: boolean
  companyName: string
  phone: string
  email: string
}

export function SettingsManager() {
  const [settings, setSettings] = useState<Settings>({
    pricingEnabled: false,
    companyName: 'Unique Broadband Systems',
    phone: '1-877-669-8533',
    email: 'sales@uniquesys.com',
  })
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadSettings()
  }, [])

  async function loadSettings() {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/settings')
      if (res.ok) {
        const data = await res.json()
        setSettings(data)
      }
    } catch (error) {
      setMessage(`Error loading settings: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })

      if (!res.ok) throw new Error('Failed to save settings')

      setMessage('Settings saved successfully!')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      setMessage(`Error saving settings: ${error}`)
    }
  }

  if (loading) return <div className="text-center py-8">Loading...</div>

  return (
    <div className="space-y-6">
      {message && (
        <Alert className="bg-white border-2 border-slate-300">
          <AlertDescription className="flex justify-between items-center">
            {message}
            <button onClick={() => setMessage('')} className="text-xs" aria-label="Close message">
              <X className="w-4 h-4" />
            </button>
          </AlertDescription>
        </Alert>
      )}

      {/* Pricing Settings */}
      <Card className="bg-white border-2 border-slate-300">
        <CardHeader>
          <CardTitle>Pricing Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div>
              <div className="font-semibold text-blue-900">Enable Pricing</div>
              <div className="text-sm text-blue-700">
                Show prices for products when enabled
              </div>
            </div>
            <Switch
              checked={settings.pricingEnabled}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, pricingEnabled: checked })
              }
            />
          </div>

          {settings.pricingEnabled && (
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-green-900 font-medium">✓ Pricing is ENABLED</div>
              <div className="text-sm text-green-700 mt-1">
                Customers will see product prices on the website
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Company Information */}
      <Card className="bg-white border-2 border-slate-300">
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Company Name</label>
            <Input
              value={settings.companyName}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
              placeholder="Company name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Phone</label>
            <Input
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              placeholder="Phone number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <Input
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              placeholder="Email address"
            />
          </div>

          <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white w-full">
            Save Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
