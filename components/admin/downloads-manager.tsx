"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Trash2, Upload, Plus, FileText } from "lucide-react"

interface DownloadItem {
  id: string
  name: string
  description: string
  category: string
  filename: string
  size: number
  uploadedAt: string
}

const CATEGORIES = [
  "Product Catalogs",
  "Technical Datasheets",
  "Software & Tools",
  "CAD & 3D Models",
  "Case Studies",
  "Brochures",
  "Other",
]

export default function DownloadsManager() {
  const [downloads, setDownloads] = useState<DownloadItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [showForm, setShowForm] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "Product Catalogs",
    file: null as File | null,
  })

  useEffect(() => {
    loadDownloads()
  }, [])

  const loadDownloads = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/admin/downloads")
      if (res.ok) {
        const data = await res.json()
        setDownloads(data)
      }
    } catch (err) {
      setError("Failed to load downloads")
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData({ ...formData, file })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!formData.file) {
      setError("Please select a file to upload")
      return
    }

    if (!formData.name.trim()) {
      setError("Please enter a name for this download")
      return
    }

    try {
      setLoading(true)
      const uploadFormData = new FormData()
      uploadFormData.append("file", formData.file)
      uploadFormData.append("name", formData.name)
      uploadFormData.append("description", formData.description)
      uploadFormData.append("category", formData.category)

      const res = await fetch("/api/admin/downloads", {
        method: "POST",
        body: uploadFormData,
      })

      if (res.ok) {
        setSuccess("Download uploaded successfully!")
        setFormData({ name: "", description: "", category: "Product Catalogs", file: null })
        setShowForm(false)
        loadDownloads()
      } else {
        const data = await res.json()
        setError(data.error || "Failed to upload file")
      }
    } catch (err) {
      setError("Failed to upload file")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (filename: string) => {
    if (!confirm("Are you sure you want to delete this download?")) return

    try {
      const res = await fetch(`/api/admin/downloads?filename=${encodeURIComponent(filename)}`, {
        method: "DELETE",
      })

      if (res.ok) {
        setSuccess("Download deleted successfully!")
        loadDownloads()
      } else {
        setError("Failed to delete download")
      }
    } catch (err) {
      setError("Failed to delete download")
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const groupedDownloads = CATEGORIES.reduce(
    (acc, category) => {
      acc[category] = downloads.filter((d) => d.category === category)
      return acc
    },
    {} as Record<string, DownloadItem[]>,
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Downloads & Resources</h2>
        <Button className="bg-primary" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          {showForm ? "Cancel" : "Add Download"}
        </Button>
      </div>

      {error && (
        <Alert className="bg-red-500/10 border-red-500/20">
          <AlertDescription className="text-red-500">{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="bg-green-500/10 border-green-500/20">
          <AlertDescription className="text-green-500">{success}</AlertDescription>
        </Alert>
      )}

      {showForm && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Upload New Download</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-foreground">
                  File Name *
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., Product Catalog 2024"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-secondary border-border"
                />
              </div>

              <div>
                <Label htmlFor="description" className="text-foreground">
                  Description
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe what this file contains..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="bg-secondary border-border"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="category" className="text-foreground">
                  Category *
                </Label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-foreground"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="file" className="text-foreground">
                  Select PDF File *
                </Label>
                <div className="relative">
                  <input
                    id="file"
                    type="file"
                    accept=".pdf,.zip,.exe,.step,.iges,.stp"
                    onChange={handleFileChange}
                    className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-foreground file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white cursor-pointer"
                  />
                  {formData.file && (
                    <p className="text-sm text-green-500 mt-2">
                      Selected: {formData.file.name} ({formatFileSize(formData.file.size)})
                    </p>
                  )}
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full bg-primary">
                <Upload className="h-4 w-4 mr-2" />
                {loading ? "Uploading..." : "Upload File"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loading && !showForm ? (
        <div className="text-center py-8 text-muted-foreground">Loading downloads...</div>
      ) : Object.keys(groupedDownloads).length === 0 || downloads.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="py-8 text-center text-muted-foreground">
            No downloads available. Start by adding your first resource!
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedDownloads).map(([category, items]) =>
            items.length > 0 ? (
              <Card key={category} className="bg-card border-border overflow-hidden">
                <CardHeader className="bg-secondary/50">
                  <CardTitle className="text-lg">{category}</CardTitle>
                  <p className="text-sm text-muted-foreground">{items.length} file(s)</p>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {items.map((download) => (
                      <div
                        key={download.id}
                        className="flex items-start justify-between p-4 bg-secondary/20 rounded-lg border border-border hover:border-primary/50 transition-colors"
                      >
                        <div className="flex items-start gap-4 flex-1">
                          <FileText className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-foreground truncate">{download.name}</h4>
                            {download.description && (
                              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                {download.description}
                              </p>
                            )}
                            <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                              <span>{formatFileSize(download.size)}</span>
                              <span>{formatDate(download.uploadedAt)}</span>
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(download.filename)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-500/10 flex-shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : null,
          )}
        </div>
      )}
    </div>
  )
}
