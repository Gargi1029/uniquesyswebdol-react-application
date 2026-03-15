import { type NextRequest, NextResponse } from "next/server"
import { promises as fs } from 'fs'
import path from 'path'

const CATEGORIES_FILE = path.join(process.cwd(), 'data', 'categories.json')

export async function GET() {
  try {
    const fileContent = await fs.readFile(CATEGORIES_FILE, 'utf-8')
    const categories = JSON.parse(fileContent)
    return NextResponse.json(categories)
  } catch (error) {
    return NextResponse.json({ error: "Server error", details: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, category, categoryId } = await request.json()
    
    // Read existing categories
    const fileContent = await fs.readFile(CATEGORIES_FILE, 'utf-8')
    let categories = JSON.parse(fileContent)

    if (action === 'create') {
      categories.push(category)
    } else if (action === 'update') {
      const index = categories.findIndex((c: any) => c.id === category.id)
      if (index !== -1) {
        categories[index] = category
      }
    } else if (action === 'delete') {
      categories = categories.filter((c: any) => c.id !== categoryId)
    }

    // Write back to file
    await fs.writeFile(CATEGORIES_FILE, JSON.stringify(categories, null, 2), 'utf-8')

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error managing categories:', error)
    return NextResponse.json(
      { error: 'Failed to manage categories' },
      { status: 500 }
    )
  }
}