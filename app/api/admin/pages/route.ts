import { type NextRequest, NextResponse } from "next/server"
import { isAuthenticated } from "@/lib/auth"
import { promises as fs } from "fs"
import path from "path"

interface PageContent {
  id: string
  slug: string
  title: string
  subtitle: string
  description: string
  sections: Array<{
    id: string
    title: string
    content: string
    imageUrl?: string
    order: number
  }>
  heroImage?: string
  metaDescription: string
  updatedAt: string
  updatedBy: string
}

const DATA_DIR = path.join(process.cwd(), "data")
const PAGES_FILE = path.join(DATA_DIR, "pages.json")

async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR)
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true })
  }
}

async function readPages(): Promise<PageContent[]> {
  await ensureDataDir()
  try {
    const data = await fs.readFile(PAGES_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return getDefaultPages()
  }
}

async function writePages(pages: PageContent[]): Promise<void> {
  await ensureDataDir()
  await fs.writeFile(PAGES_FILE, JSON.stringify(pages, null, 2))
}

function getDefaultPages(): PageContent[] {
  return [
    {
      id: "home",
      slug: "home",
      title: "Welcome to Unique Broadband Systems",
      subtitle: "Leading RF & Microwave Component Solutions",
      description: "Precision-engineered components for demanding applications",
      heroImage: "/hero-banner.jpg",
      metaDescription: "RF and microwave components manufacturer",
      sections: [
        {
          id: "about-section",
          title: "About Us",
          content: "We are a leading manufacturer of RF and microwave components with decades of experience.",
          order: 1,
        },
      ],
      updatedAt: new Date().toISOString(),
      updatedBy: "system",
    },
    {
      id: "about",
      slug: "about",
      title: "About Us",
      subtitle: "Our Story and Vision",
      description: "Learn more about Unique Broadband Systems",
      metaDescription: "About Unique Broadband Systems",
      sections: [
        {
          id: "company-info",
          title: "Company Information",
          content: "Founded with a commitment to excellence in RF and microwave engineering.",
          order: 1,
        },
      ],
      updatedAt: new Date().toISOString(),
      updatedBy: "system",
    },
    {
      id: "services",
      slug: "services",
      title: "Our Services",
      subtitle: "Comprehensive Solutions",
      description: "Explore our range of professional services",
      metaDescription: "Services provided by Unique Broadband Systems",
      sections: [
        {
          id: "service-intro",
          title: "Services Overview",
          content: "We offer custom engineering, design, and manufacturing services.",
          order: 1,
        },
      ],
      updatedAt: new Date().toISOString(),
      updatedBy: "system",
    },
    {
      id: "contact",
      slug: "contact",
      title: "Contact Us",
      subtitle: "Get in Touch",
      description: "We'd love to hear from you",
      metaDescription: "Contact Unique Broadband Systems",
      sections: [],
      updatedAt: new Date().toISOString(),
      updatedBy: "system",
    },
  ]
}

// GET - List all pages
export async function GET(request: NextRequest) {
  try {
    if (!isAuthenticated()) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const pages = await readPages()
    const slug = request.nextUrl.searchParams.get("slug")

    if (slug) {
      const page = pages.find((p) => p.slug === slug)
      if (!page) {
        return NextResponse.json({ error: "Page not found" }, { status: 404 })
      }
      return NextResponse.json(page)
    }

    return NextResponse.json(pages)
  } catch (error) {
    console.error("Error reading pages:", error)
    return NextResponse.json({ error: "Failed to read pages" }, { status: 500 })
  }
}

// POST - Create or update page content
export async function POST(request: NextRequest) {
  try {
    if (!isAuthenticated()) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { slug, title, subtitle, description, sections, heroImage, metaDescription } = body

    if (!slug || !title) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const pages = await readPages()
    let page = pages.find((p) => p.slug === slug)

    if (page) {
      // Update existing page
      page.title = title
      page.subtitle = subtitle || page.subtitle
      page.description = description || page.description
      page.sections = sections || page.sections
      page.heroImage = heroImage || page.heroImage
      page.metaDescription = metaDescription || page.metaDescription
      page.updatedAt = new Date().toISOString()
      page.updatedBy = "admin"
    } else {
      // Create new page
      page = {
        id: slug,
        slug,
        title,
        subtitle: subtitle || "",
        description: description || "",
        sections: sections || [],
        heroImage: heroImage,
        metaDescription: metaDescription || "",
        updatedAt: new Date().toISOString(),
        updatedBy: "admin",
      }
      pages.push(page)
    }

    await writePages(pages)
    return NextResponse.json(page, { status: 201 })
  } catch (error) {
    console.error("Error saving page:", error)
    return NextResponse.json({ error: "Failed to save page" }, { status: 500 })
  }
}

// PUT - Update page section
export async function PUT(request: NextRequest) {
  try {
    if (!isAuthenticated()) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { slug, sectionId, sectionData } = body

    if (!slug || !sectionId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const pages = await readPages()
    const page = pages.find((p) => p.slug === slug)

    if (!page) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 })
    }

    const sectionIndex = page.sections.findIndex((s) => s.id === sectionId)
    if (sectionIndex >= 0) {
      page.sections[sectionIndex] = {
        ...page.sections[sectionIndex],
        ...sectionData,
      }
    } else {
      page.sections.push({
        id: sectionId,
        ...sectionData,
        order: page.sections.length + 1,
      })
    }

    page.updatedAt = new Date().toISOString()
    page.updatedBy = "admin"

    await writePages(pages)
    return NextResponse.json(page)
  } catch (error) {
    console.error("Error updating section:", error)
    return NextResponse.json({ error: "Failed to update section" }, { status: 500 })
  }
}

// DELETE - Delete page section
export async function DELETE(request: NextRequest) {
  try {
    if (!isAuthenticated()) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { slug, sectionId } = body

    if (!slug || !sectionId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const pages = await readPages()
    const page = pages.find((p) => p.slug === slug)

    if (!page) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 })
    }

    page.sections = page.sections.filter((s) => s.id !== sectionId)
    page.updatedAt = new Date().toISOString()
    page.updatedBy = "admin"

    await writePages(pages)
    return NextResponse.json(page)
  } catch (error) {
    console.error("Error deleting section:", error)
    return NextResponse.json({ error: "Failed to delete section" }, { status: 500 })
  }
}
