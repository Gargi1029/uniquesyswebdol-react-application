"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Download,
  Database,
  FileArchive,
  HardDrive,
  Calendar,
  FileJson
} from "lucide-react"

export default function DataBackupPage() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null)

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  const handleBackup = async (type: string) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/backup?type=${type}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `ubs-${type}-backup-${new Date().toISOString().split('T')[0]}.${type === 'full' ? 'zip' : 'json'}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        showMessage("success", `${type.charAt(0).toUpperCase() + type.slice(1)} backup downloaded successfully`)
      } else {
        showMessage("error", "Failed to create backup")
      }
    } catch (error) {
      showMessage("error", "Failed to create backup")
    } finally {
      setLoading(false)
    }
  }

  const backupOptions = [
    {
      id: "full",
      title: "Full Site Backup",
      description: "Complete backup including database and all assets",
      icon: FileArchive,
      color: "#00AEEF",
      includes: ["Products database", "Categories", "Settings", "Images", "3D Models", "PDFs"]
    },
    {
      id: "database",
      title: "Database Only",
      description: "Export all database data as JSON",
      icon: Database,
      color: "#10b981",
      includes: ["Products", "Categories", "Settings", "Services", "Careers", "Orders"]
    },
    {
      id: "assets",
      title: "Assets Only",
      description: "Download all media files and documents",
      icon: HardDrive,
      color: "#f59e0b",
      includes: ["Product images", "3D model files", "PDF documents", "Logos"]
    }
  ]

  return (
    <div className="container mx-auto py-6 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Database className="h-8 w-8" style={{ color: '#00AEEF' }} />
          <div>
            <h1 className="text-3xl font-bold">Data & Backup</h1>
            <p className="text-muted-foreground">
              Export database and create backups of your website data
            </p>
          </div>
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

      {/* Backup Options */}
      <div className="grid gap-6 md:grid-cols-3 mb-8">
        {backupOptions.map((option) => {
          const Icon = option.icon
          return (
            <Card key={option.id} className="border-2 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Icon className="h-8 w-8" style={{ color: option.color }} />
                  <Button
                    onClick={() => handleBackup(option.id)}
                    disabled={loading}
                    style={{ background: option.color }}
                    className="text-white"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </>
                    )}
                  </Button>
                </div>
                <CardTitle>{option.title}</CardTitle>
                <CardDescription>{option.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <h4 className="text-sm font-semibold mb-2">Includes:</h4>
                <ul className="text-sm space-y-1">
                  {option.includes.map((item, index) => (
                    <li key={index} className="flex items-center gap-2 text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3" style={{ color: option.color }} />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Info Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-l-4" style={{ borderLeftColor: '#00AEEF' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Backup Best Practices
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>• <strong>Regular Backups:</strong> Create backups weekly or before major changes</p>
            <p>• <strong>Multiple Locations:</strong> Store backups in different locations</p>
            <p>• <strong>Test Restores:</strong> Periodically test backup restoration</p>
            <p>• <strong>Version Control:</strong> Keep multiple backup versions</p>
          </CardContent>
        </Card>

        <Card className="border-l-4" style={{ borderLeftColor: '#10b981' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileJson className="h-5 w-5" />
              What's Included?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>• <strong>Products:</strong> All product data, SKUs, and configurations</p>
            <p>• <strong>Categories:</strong> Product categorization structure</p>
            <p>• <strong>Services:</strong> RF/Microwave service descriptions</p>
            <p>• <strong>Careers:</strong> Job postings and applicant data</p>
            <p>• <strong>Assets:</strong> Images, 3D models, and PDFs</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Backups Info */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Backup Information</CardTitle>
          <CardDescription>
            Backups are generated on-demand and downloaded directly to your device
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileArchive className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-blue-900">Full Backup (ZIP)</h4>
                <p className="text-sm text-blue-700">
                  Contains all JSON files and a compressed archive of all assets. Extract and store securely.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
              <div className="p-2 bg-green-100 rounded-lg">
                <Database className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h4 className="font-semibold text-green-900">Database Backup (JSON)</h4>
                <p className="text-sm text-green-700">
                  Single JSON file containing all database records. Easy to review and restore.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-orange-50 rounded-lg">
              <div className="p-2 bg-orange-100 rounded-lg">
                <HardDrive className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <h4 className="font-semibold text-orange-900">Assets Backup (ZIP)</h4>
                <p className="text-sm text-orange-700">
                  Compressed archive of all media files organized by type. Preserves folder structure.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
