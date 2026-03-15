import { type NextRequest, NextResponse } from "next/server"
import { verifyAuth } from "@/lib/auth"
import { getOrders, createOrder, updateOrder } from "@/lib/db"

export async function GET() {
  try {
    const orders = await getOrders()
    return NextResponse.json(orders)
  } catch (error) {
    return NextResponse.json({ error: "Server error", details: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  // Orders can be created without auth (from frontend checkout)
  try {
    const data = await request.json()
    const order = await createOrder(data)
    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Server error", details: String(error) }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  if (!verifyAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const url = new URL(request.url)
    const id = url.searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: "Order ID required" }, { status: 400 })
    }

    const data = await request.json()
    const order = await updateOrder(id, data)

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    return NextResponse.json(order)
  } catch (error) {
    return NextResponse.json({ error: "Server error", details: String(error) }, { status: 500 })
  }
}
