import { type NextRequest, NextResponse } from "next/server"
import { verifyAuth } from "@/lib/auth"
import { getProducts, createProduct, updateProduct } from "@/lib/db"

// Bulk import products from CSV
export async function POST(request: NextRequest) {
  if (!verifyAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { products: productsToImport } = await request.json()
    
    if (!Array.isArray(productsToImport) || productsToImport.length === 0) {
      return NextResponse.json({ error: "No products provided" }, { status: 400 })
    }

    // Get existing products to check for duplicates
    const existingProducts = await getProducts()
    const existingBySlug = new Map(existingProducts.map(p => [p.slug, p]))
    const existingByName = new Map(existingProducts.map(p => [p.name.toLowerCase(), p]))

    const results = {
      created: 0,
      updated: 0,
      errors: [] as string[],
    }

    for (const productData of productsToImport) {
      try {
        const slug = productData.slug || productData.name?.toLowerCase().replace(/\s+/g, '-')
        
        // Check if product already exists
        const existingProduct = existingBySlug.get(slug) || 
                                existingByName.get(productData.name?.toLowerCase())

        if (existingProduct) {
          // Update existing product
          await updateProduct(existingProduct.id, {
            ...existingProduct,
            ...productData,
            slug,
            updatedAt: new Date().toISOString(),
          })
          results.updated++
        } else {
          // Create new product
          await createProduct({
            ...productData,
            slug,
            images: productData.images || [],
            pricingEnabled: productData.pricingEnabled ?? false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          })
          results.created++
        }
      } catch (error) {
        results.errors.push(`Error processing product "${productData.name}": ${String(error)}`)
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${productsToImport.length} products. Created: ${results.created}, Updated: ${results.updated}`,
      ...results,
    })
  } catch (error) {
    return NextResponse.json({ error: "Server error", details: String(error) }, { status: 500 })
  }
}
