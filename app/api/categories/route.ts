import { NextResponse } from "next/server"
import { getCategories } from "@/lib/db"

export const dynamic = "force-dynamic"
export const revalidate = 60

export async function GET() {
  try {
    const categories = await getCategories()
    return NextResponse.json(categories, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    })
  } catch (error) {
    console.error("Error fetching categories:", error)
    return NextResponse.json(
      { error: "Failed to fetch categories", details: String(error) },
      { status: 500 }
    )
  }
}
