"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Trash2, Upload, Plus, Image as ImageIcon } from "lucide-react"

interface PageImage {
  id: string
  page: string
  section: string
  filename: string
  url: string
  uploadedAt: string
}

const PAGES = [
  { value: "home", label: "Home Page" },
  { value: "about", label: "About Page" },
  { value: "products", label: "Products Page" },
  { value: "services", label: "Services Page" },
  { value: "contact", label: "Contact Page" },
  { value: "careers", label: "Careers Page" },
  { value: "downloads", label: "Downloads Page" },
]

const SECTIONS: Record<string, string[]> = {
  home: ["Hero Banner", "About Section", "Industries", "Products Preview"],
  about: ["Hero Banner", "Company Overview", "Team", "Highlights"],
  products: ["Hero Banner", "Product List", "Category Images"],
  services: ["Hero Banner", "Service Cards"],
  contact: ["Hero Banner", "Map", "Office Image"],
  careers: ["Hero Banner", "Job Listings"],
  downloads: ["Hero Banner", "Resources"],
}

export default function PageImagesManager() {
  const [images, setImages] = useState<PageImage[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [selectedPage, setSelectedPage] = useState("home")

  const [formData, setFormData] = useState({
    page: "home",
    section: "Hero Banner",
    file: null as File | null,
  })

  const loadImages = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/admin/page-images?page=${selectedPage}`)
      if (res.ok) {
        const data = await res.json()
        setImages(data)
      }
    } catch (err) {
      setError("Failed to load images")
    } finally {
      setLoading(false)
    }
  }, [selectedPage])

  useEffect(() => {
    loadImages()
  }, [loadImages])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("Please select an image file")
        return
      }
      setFormData({ ...formData, file })
      setError("")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!formData.file) {
      setError("Please select an image to upload")
      return
    }

    try {
      setLoading(true)
      const uploadFormData = new FormData()
      uploadFormData.append("file", formData.file)
      uploadFormData.append("page", formData.page)
      uploadFormData.append("section", formData.section)

      const res = await fetch("/api/admin/page-images", {
        method: "POST",
        body: uploadFormData,
      })

      if (res.ok) {
        setSuccess("Image uploaded successfully!")
        setFormData({ page: formData.page, section: "Hero Banner", file: null })
        setShowForm(false)
        loadImages()
      } else {
        const data = await res.json()
        setError(data.error || "Failed to upload image")
      }
    } catch (err) {
      setError("Failed to upload image")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (filename: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return

    try {
      const res = await fetch(`/api/admin/page-images?filename=${encodeURIComponent(filename)}`, {
        method: "DELETE",
      })

      if (res.ok) {
        setSuccess("Image deleted successfully!")
        loadImages()
      } else {
        setError("Failed to delete image")
      }
    } catch (err) {
      setError("Failed to delete image")
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const currentPage = PAGES.find((p) => p.value === selectedPage)?.label || "Home"
  const sections = SECTIONS[selectedPage] || []

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Page Images</h2>
        <Button className="bg-primary" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          {showForm ? "Cancel" : "Add Image"}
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

      {/* Page Selector */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg">Select Page</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {PAGES.map((page) => (
              <Button
                key={page.value}
                variant={selectedPage === page.value ? "default" : "outline"}
                className={selectedPage === page.value ? "bg-primary" : ""}
                onClick={() => setSelectedPage(page.value)}
              >
                {page.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {showForm && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Upload Image for {currentPage}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="section" className="text-foreground">
                  Section *
                </Label>
                <select
                  id="section"
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                  className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-foreground"
                >
                  {sections.map((section) => (
                    <option key={section} value={section}>
                      {section}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="image" className="text-foreground">
                  Select Image *
                </Label>
                <div className="relative">
                  <input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-foreground file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white cursor-pointer"
                  />
                  {formData.file && (
                    <p className="text-sm text-green-500 mt-2">Selected: {formData.file.name}</p>
                  )}
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full bg-primary">
                <Upload className="h-4 w-4 mr-2" />
                {loading ? "Uploading..." : "Upload Image"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Images Grid */}
      {loading && !showForm ? (
        <div className="text-center py-8 text-muted-foreground">Loading images...</div>
      ) : images.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="py-8 text-center text-muted-foreground">
            No images uploaded for {currentPage} yet. Start by uploading your first image!
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((image) => (
            <Card key={image.id} className="bg-card border-border overflow-hidden hover:border-primary/50 transition-colors">
              <div className="relative h-48 bg-secondary/30 overflow-hidden">
                <img
                  src={image.url}
                  alt={image.section}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ccc' width='100' height='100'/%3E%3C/svg%3E"
                  }}
                />
              </div>
              <CardContent className="p-4">
                <h4 className="font-semibold text-foreground truncate">{image.section}</h4>
                <p className="text-xs text-muted-foreground mt-1">{formatDate(image.uploadedAt)}</p>
                <p className="text-xs text-muted-foreground truncate">{image.filename}</p>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(image.filename)}
                  className="mt-3 w-full text-red-500 hover:text-red-600 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
