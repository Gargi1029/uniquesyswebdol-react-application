import { type NextRequest, NextResponse } from "next/server"
import { isAuthenticated } from "@/lib/auth"
import { getProduct, updateProduct } from "@/lib/db"

interface ProductUpdateData {
  name?: string
  description?: string
  seriesNo?: string
  partNumberPrefix?: string
  sku?: string
  basePrice?: number
  pricingEnabled?: boolean
  glbModel?: string
  images?: string[]
  configuration?: {
    wgSizes: string[]
    materials: string[]
    geometries: string[]
    finishes: string[]
    paints: string[]
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { id } = await params

    // Verify product exists
    const existingProduct = await getProduct(id)
    if (!existingProduct) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      )
    }

    const data: ProductUpdateData = await request.json()

    // Validate pricing data if pricing is enabled
    if (data.pricingEnabled && (data.basePrice === undefined || data.basePrice === null)) {
      return NextResponse.json(
        { error: "Base price is required when pricing is enabled" },
        { status: 400 }
      )
    }

    // Validate SKU if provided
    if (data.sku && typeof data.sku !== "string") {
      return NextResponse.json(
        { error: "SKU must be a string" },
        { status: 400 }
      )
    }

    // Update product
    const updatedProduct = await updateProduct(id, {
      ...data,
      slug: data.name ? 
        data.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") 
        : existingProduct.slug,
    })

    if (!updatedProduct) {
      return NextResponse.json(
        { error: "Failed to update product" },
        { status: 500 }
      )
    }

    return NextResponse.json(updatedProduct, { status: 200 })
  } catch (error) {
    console.error("Product update error:", error)
    return NextResponse.json(
      {
        error: "Failed to update product",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}
