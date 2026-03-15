import { type NextRequest, NextResponse } from "next/server"
import { promises as fs } from 'fs'
import path from 'path'
import {
  LegacyProductSchema,
  LegacyProductsArraySchema,
  LegacyProductsMutationSchema,
} from '@/lib/cms-zod-schemas'

const PRODUCTS_FILE = path.join(process.cwd(), 'data', 'products.json')

export async function GET() {
  try {
    const fileContent = await fs.readFile(PRODUCTS_FILE, 'utf-8')
    const products = JSON.parse(fileContent)
    const parsed = LegacyProductsArraySchema.safeParse(products)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid products data format', details: parsed.error.flatten() },
        { status: 500 }
      )
    }

    return NextResponse.json(parsed.data)
  } catch (error) {
    return NextResponse.json({ error: "Server error", details: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()
    const parsedPayload = LegacyProductsMutationSchema.safeParse(payload)

    if (!parsedPayload.success) {
      return NextResponse.json(
        { error: 'Invalid request payload', details: parsedPayload.error.flatten() },
        { status: 400 }
      )
    }

    const { action, product, productId } = parsedPayload.data
    
    // Read existing products
    const fileContent = await fs.readFile(PRODUCTS_FILE, 'utf-8')
    let products = JSON.parse(fileContent)
    const parsedProducts = LegacyProductsArraySchema.safeParse(products)

    if (!parsedProducts.success) {
      return NextResponse.json(
        { error: 'Invalid products data format', details: parsedProducts.error.flatten() },
        { status: 500 }
      )
    }

    products = parsedProducts.data

    if (action === 'create') {
      const parsedProduct = LegacyProductSchema.safeParse(product)
      if (!parsedProduct.success) {
        return NextResponse.json(
          { error: 'Invalid product data', details: parsedProduct.error.flatten() },
          { status: 400 }
        )
      }

      products.push(parsedProduct.data)
    } else if (action === 'update') {
      const parsedProduct = LegacyProductSchema.safeParse(product)
      if (!parsedProduct.success) {
        return NextResponse.json(
          { error: 'Invalid product data', details: parsedProduct.error.flatten() },
          { status: 400 }
        )
      }

      const index = products.findIndex((p: any) => p.id === parsedProduct.data.id)
      if (index !== -1) {
        products[index] = parsedProduct.data
      } else {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 })
      }
    } else if (action === 'delete') {
      products = products.filter((p: any) => p.id !== productId)
    }

    // Write back to file
    await fs.writeFile(PRODUCTS_FILE, JSON.stringify(products, null, 2), 'utf-8')

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error managing products:', error)
    return NextResponse.json(
      { error: 'Failed to manage products' },
      { status: 500 }
    )
  }
}
