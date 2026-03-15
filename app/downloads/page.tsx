import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Download, FileCode, FileImage, Book } from "lucide-react"

export const metadata: Metadata = {
  title: "Downloads",
  description: "Download product catalogs, technical datasheets, CAD models, and documentation for RF and microwave components from Unique Broadband Systems.",
  keywords: ["RF datasheets", "product catalogs", "CAD models", "technical documentation", "waveguide specifications"],
  openGraph: {
    title: "Downloads | Unique Broadband Systems",
    description: "Download product catalogs, technical datasheets, and documentation for RF components.",
    url: "https://uniquesys.com/downloads",
  },
  alternates: {
    canonical: "https://uniquesys.com/downloads",
  },
}

const CATEGORY_ICONS: Record<string, typeof Book> = {
  "Product Catalogs": Book,
  "Technical Datasheets": FileText,
  "Software & Tools": FileCode,
  "CAD & 3D Models": FileImage,
  "Case Studies": FileText,
  Brochures: Book,
  Other: FileText,
}

const getBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`
  }
  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000"
  }
  return ""
}

interface DownloadItem {
  id: string
  name: string
  description: string
  category: string
  filename: string
  size: number
  uploadedAt: string
}

async function getDownloads(): Promise<DownloadItem[]> {
  try {
    const baseUrl = getBaseUrl()
    if (!baseUrl) {
      return []
    }
    const res = await fetch(`${baseUrl}/api/admin/downloads`, {
      next: { revalidate: 60 },
    })
    if (res.ok) {
      return await res.json()
    }
  } catch (error) {
    console.error("Failed to fetch downloads:", error)
  }
  return []
}

function formatFileSize(bytes: number) {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
}

export default async function DownloadsPage() {
  const downloads = await getDownloads()

  // Group downloads by category
  const groupedDownloads = downloads.reduce(
    (acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = []
      }
      acc[item.category].push(item)
      return acc
    },
    {} as Record<string, DownloadItem[]>,
  )

  const hasDownloads = Object.keys(groupedDownloads).length > 0
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Page Header */}
        <section className="py-12 bg-secondary/30 border-b border-border">
          <div className="container mx-auto px-4">
            <nav className="text-sm mb-4">
              <Link href="/" className="text-muted-foreground hover:text-primary">
                Home
              </Link>
              <span className="mx-2 text-muted-foreground">/</span>
              <span className="text-foreground">Downloads</span>
            </nav>
            <h1 className="text-3xl lg:text-4xl font-bold">
              Downloads & <span className="text-accent">Resources</span>
            </h1>
            <p className="text-muted-foreground mt-2">
              Access product catalogs, technical documentation, and software tools
            </p>
          </div>
        </section>

        {/* Downloads Content */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            {!hasDownloads ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No resources available yet.</p>
                <p className="text-sm text-muted-foreground">
                  Please check back soon or <Link href="/contact" className="text-primary hover:underline">contact us</Link> for specific documentation.
                </p>
              </div>
            ) : (
              <div className="space-y-12">
                {Object.entries(groupedDownloads).map(([category, items]) => {
                  const Icon = CATEGORY_ICONS[category] || FileText
                  return (
                    <div key={category}>
                      <div className="flex items-center gap-3 mb-6">
                        <Icon className="h-6 w-6 text-primary" />
                        <h2 className="text-xl font-bold">{category}</h2>
                        <span className="text-sm text-muted-foreground ml-auto">{items.length} file(s)</span>
                      </div>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {items.map((item) => (
                          <Card key={item.id} className="bg-card border-border hover:border-primary transition-colors flex flex-col">
                            <CardHeader className="pb-2">
                              <CardTitle className="text-base truncate">{item.name}</CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col flex-1">
                              <p className="text-sm text-muted-foreground mb-4 flex-1 line-clamp-3">
                                {item.description || "Download this resource"}
                              </p>
                              <div className="flex items-center justify-between pt-4 border-t border-border">
                                <div className="text-xs text-muted-foreground">
                                  {formatFileSize(item.size)}
                                </div>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  asChild
                                >
                                  <a href={`/downloads/${item.filename}`} download>
                                    <Download className="h-4 w-4 mr-1" />
                                    Download
                                  </a>
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>

        {/* Request Access Section */}
        <section className="py-16 bg-secondary/20">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold mb-4">Need Custom Documentation?</h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              Contact our technical support team for custom datasheets, integration guides, or specific product
              documentation.
            </p>
            <Button asChild>
              <Link href="/contact">Request Documentation</Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
