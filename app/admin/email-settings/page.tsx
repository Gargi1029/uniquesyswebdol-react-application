"use client"

import { useCallback, useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Mail, 
  Send, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  Server,
  Users,
  Settings,
  TestTube
} from "lucide-react"

interface EmailConfig {
  smtp: {
    host: string
    port: number
    secure: boolean
    user: string
    password?: string
  }
  recipients: {
    admin: string
    sales: string
    support: string
    orders: string
  }
  sender: {
    fromName: string
    fromEmail: string
    replyTo: string
  }
  templates: {
    orderConfirmation: boolean
    adminNotification: boolean
    statusUpdate: boolean
  }
}

export default function EmailSettingsPage() {
  const [config, setConfig] = useState<EmailConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testEmail, setTestEmail] = useState("")
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null)

  const showMessage = useCallback((type: "success" | "error", text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }, [])

  const loadConfig = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/email-config")
      const data = await response.json()

      if (data.success) {
        setConfig(data.config)
      } else {
        showMessage("error", "Failed to load email configuration")
      }
    } catch (error) {
      showMessage("error", "Failed to load email configuration")
    } finally {
      setLoading(false)
    }
  }, [showMessage])

  useEffect(() => {
    loadConfig()
  }, [loadConfig])

  const saveConfig = async () => {
    if (!config) return

    setSaving(true)
    setMessage(null)

    try {
      const response = await fetch("/api/admin/email-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      })

      const data = await response.json()

      if (data.success) {
        showMessage("success", "Email configuration saved successfully")
        setConfig(data.config)
      } else {
        showMessage("error", data.error || "Failed to save configuration")
      }
    } catch (error: any) {
      showMessage("error", error.message || "Failed to save configuration")
    } finally {
      setSaving(false)
    }
  }

  const sendTestEmail = async () => {
    if (!testEmail) {
      showMessage("error", "Please enter a test email address")
      return
    }

    setTesting(true)
    setMessage(null)

    try {
      const response = await fetch("/api/admin/email-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testEmail })
      })

      const data = await response.json()

      if (data.success) {
        showMessage("success", `Test email sent to ${testEmail}`)
        setTestEmail("")
      } else {
        showMessage("error", data.error || "Failed to send test email")
      }
    } catch (error: any) {
      showMessage("error", error.message || "Failed to send test email")
    } finally {
      setTesting(false)
    }
  }

  const updateConfig = (path: string[], value: any) => {
    if (!config) return

    const newConfig = { ...config }
    let current: any = newConfig

    for (let i = 0; i < path.length - 1; i++) {
      current[path[i]] = { ...current[path[i]] }
      current = current[path[i]]
    }

    current[path[path.length - 1]] = value
    setConfig(newConfig)
  }

  if (loading) {
    return (
      <div className="container mx-auto py-10 px-4">
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading email configuration...</p>
        </div>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="container mx-auto py-10 px-4">
        <Alert className="border-red-500 bg-red-50">
          <XCircle className="h-4 w-4 text-red-600" />
          <AlertDescription>
            Failed to load email configuration
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-10 px-4 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Email Configuration</h1>
        <p className="text-sm text-muted-foreground">
          Manage email settings, SMTP configuration, and recipient addresses
        </p>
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

      {/* Save Button */}
      <div className="mb-6 flex justify-end">
        <Button onClick={saveConfig} disabled={saving} size="sm" className="h-9 bg-black text-white hover:bg-gray-800">
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Save Configuration
            </>
          )}
        </Button>
      </div>

      {/* Configuration Tabs */}
      <Tabs defaultValue="smtp" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-muted/20 p-1">
          <TabsTrigger value="smtp">
            <Server className="h-4 w-4 mr-2" />
            SMTP
          </TabsTrigger>
          <TabsTrigger value="recipients">
            <Users className="h-4 w-4 mr-2" />
            Recipients
          </TabsTrigger>
          <TabsTrigger value="sender">
            <Mail className="h-4 w-4 mr-2" />
            Sender
          </TabsTrigger>
          <TabsTrigger value="test">
            <TestTube className="h-4 w-4 mr-2" />
            Test
          </TabsTrigger>
        </TabsList>

        {/* SMTP Settings */}
        <TabsContent value="smtp">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">SMTP Server Configuration</CardTitle>
              <CardDescription>
                Configure your email server settings for sending emails
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="smtp-host">SMTP Host</Label>
                  <Input
                    id="smtp-host"
                    placeholder="smtp.gmail.com"
                    value={config.smtp.host}
                    onChange={(e) => updateConfig(["smtp", "host"], e.target.value)}
                    className="h-9 text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Your email provider's SMTP server address
                  </p>
                </div>

                <div>
                  <Label htmlFor="smtp-port">SMTP Port</Label>
                  <Input
                    id="smtp-port"
                    type="number"
                    placeholder="587"
                    value={config.smtp.port}
                    onChange={(e) => updateConfig(["smtp", "port"], parseInt(e.target.value))}
                    className="h-9 text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Usually 587 (TLS) or 465 (SSL)
                  </p>
                </div>

                <div>
                  <Label htmlFor="smtp-user">SMTP Username</Label>
                  <Input
                    id="smtp-user"
                    type="email"
                    placeholder="your-email@gmail.com"
                    value={config.smtp.user}
                    onChange={(e) => updateConfig(["smtp", "user"], e.target.value)}
                    className="h-9 text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Your email address or username
                  </p>
                </div>

                <div>
                  <Label htmlFor="smtp-password">SMTP Password</Label>
                  <Input
                    id="smtp-password"
                    type="password"
                    placeholder="••••••••"
                    value={config.smtp.password || ""}
                    onChange={(e) => updateConfig(["smtp", "password"], e.target.value)}
                    className="h-9 text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    App password or account password
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-4">
                <Switch
                  id="smtp-secure"
                  checked={config.smtp.secure}
                  onCheckedChange={(checked) => updateConfig(["smtp", "secure"], checked)}
                />
                <Label htmlFor="smtp-secure">
                  Use SSL/TLS (recommended for port 465)
                </Label>
              </div>

              <Alert>
                <Mail className="h-4 w-4" />
                <AlertDescription>
                  <strong>Gmail users:</strong> Use an App Password instead of your regular password.
                  Go to Google Account → Security → 2-Step Verification → App passwords
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recipients */}
        <TabsContent value="recipients">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Email Recipients</CardTitle>
              <CardDescription>
                Configure who receives different types of emails
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="admin-email">Admin Email *</Label>
                  <Input
                    id="admin-email"
                    type="email"
                    placeholder="admin@uniquesys.com"
                    value={config.recipients.admin}
                    onChange={(e) => updateConfig(["recipients", "admin"], e.target.value)}
                    className="h-9 text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Receives all admin notifications
                  </p>
                </div>

                <div>
                  <Label htmlFor="orders-email">Orders Email *</Label>
                  <Input
                    id="orders-email"
                    type="email"
                    placeholder="orders@uniquesys.com"
                    value={config.recipients.orders}
                    onChange={(e) => updateConfig(["recipients", "orders"], e.target.value)}
                    className="h-9 text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Receives new order notifications
                  </p>
                </div>

                <div>
                  <Label htmlFor="sales-email">Sales Email</Label>
                  <Input
                    id="sales-email"
                    type="email"
                    placeholder="sales@uniquesys.com"
                    value={config.recipients.sales}
                    onChange={(e) => updateConfig(["recipients", "sales"], e.target.value)}
                    className="h-9 text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    For sales inquiries
                  </p>
                </div>

                <div>
                  <Label htmlFor="support-email">Support Email</Label>
                  <Input
                    id="support-email"
                    type="email"
                    placeholder="support@uniquesys.com"
                    value={config.recipients.support}
                    onChange={(e) => updateConfig(["recipients", "support"], e.target.value)}
                    className="h-9 text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    For support requests
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6 border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Email Templates</CardTitle>
              <CardDescription>
                Enable or disable different email notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="order-confirmation">Order Confirmation</Label>
                  <p className="text-sm text-muted-foreground">
                    Send confirmation email to customers when they place an order
                  </p>
                </div>
                <Switch
                  id="order-confirmation"
                  checked={config.templates.orderConfirmation}
                  onCheckedChange={(checked) => updateConfig(["templates", "orderConfirmation"], checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="admin-notification">Admin Notification</Label>
                  <p className="text-sm text-muted-foreground">
                    Send notification to admin when new orders are placed
                  </p>
                </div>
                <Switch
                  id="admin-notification"
                  checked={config.templates.adminNotification}
                  onCheckedChange={(checked) => updateConfig(["templates", "adminNotification"], checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="status-update">Status Update</Label>
                  <p className="text-sm text-muted-foreground">
                    Send email when order status changes
                  </p>
                </div>
                <Switch
                  id="status-update"
                  checked={config.templates.statusUpdate}
                  onCheckedChange={(checked) => updateConfig(["templates", "statusUpdate"], checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sender Settings */}
        <TabsContent value="sender">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Sender Information</CardTitle>
              <CardDescription>
                Configure how your emails appear to recipients
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="from-name">From Name</Label>
                <Input
                  id="from-name"
                  placeholder="Unique Broadband Systems"
                  value={config.sender.fromName}
                  onChange={(e) => updateConfig(["sender", "fromName"], e.target.value)}
                  className="h-9 text-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Display name that appears in the "From" field
                </p>
              </div>

              <div>
                <Label htmlFor="from-email">From Email</Label>
                <Input
                  id="from-email"
                  type="email"
                  placeholder="noreply@uniquesys.com"
                  value={config.sender.fromEmail}
                  onChange={(e) => updateConfig(["sender", "fromEmail"], e.target.value)}
                  className="h-9 text-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Email address that appears in the "From" field
                </p>
              </div>

              <div>
                <Label htmlFor="reply-to">Reply-To Email</Label>
                <Input
                  id="reply-to"
                  type="email"
                  placeholder="sales@uniquesys.com"
                  value={config.sender.replyTo}
                  onChange={(e) => updateConfig(["sender", "replyTo"], e.target.value)}
                  className="h-9 text-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Email address where replies will be sent
                </p>
              </div>

              <Alert>
                <Mail className="h-4 w-4" />
                <AlertDescription>
                  <strong>Example:</strong> Emails will appear as "{config.sender.fromName} &lt;{config.sender.fromEmail}&gt;"
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Test Email */}
        <TabsContent value="test">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Test Email Configuration</CardTitle>
              <CardDescription>
                Send a test email to verify your settings are working correctly
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="test-email">Test Email Address</Label>
                <div className="flex gap-2">
                  <Input
                    id="test-email"
                    type="email"
                    placeholder="test@example.com"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    className="flex-1 h-9 text-sm"
                  />
                  <Button onClick={sendTestEmail} disabled={testing || !testEmail} size="sm" className="h-9">
                    {testing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send Test
                      </>
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  A test email will be sent to verify your configuration
                </p>
              </div>

              <Alert>
                <TestTube className="h-4 w-4" />
                <AlertDescription>
                  <strong>Note:</strong> Make sure to save your configuration before sending a test email.
                  The test will use your current saved settings.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
