"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { CheckCircle, Download, Home } from "lucide-react"
import { Button } from "@/components/ui/button"

interface OrderDetails {
  id: string
  name: string
  email: string
  phone: string
  company: string
  quantity: string
  partNumber: string
  description: string
  createdAt: string
  cartItems?: Array<{
    id: string
    partNumber: string
    description: string
    quantity: number
    config: Record<string, string>
  }>
}

export default function OrderConfirmationPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [orderData, setOrderData] = useState<OrderDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const orderId = searchParams.get("orderId")
    const email = searchParams.get("email")

    if (!orderId) {
      setError("No order ID provided")
      setLoading(false)
      return
    }

    // Fetch order from API
    const fetchOrder = async () => {
      try {
        const response = await fetch(`/api/orders/${orderId}`)
        if (!response.ok) {
          // If order not found in database, use URL params as fallback
          if (email) {
            setOrderData({
              id: orderId,
              name: searchParams.get("name") || "Guest",
              email: email,
              phone: searchParams.get("phone") || "N/A",
              company: searchParams.get("company") || "N/A",
              quantity: searchParams.get("quantity") || "N/A",
              partNumber: searchParams.get("partNumber") || "N/A",
              description: searchParams.get("description") || "N/A",
              createdAt: new Date().toISOString(),
            })
          } else {
            setError("Order not found")
          }
        } else {
          const data = await response.json()
          setOrderData(data)
        }
      } catch (err) {
        console.error("Failed to fetch order:", err)
        // Fallback to URL params
        if (email) {
          setOrderData({
            id: orderId,
            name: searchParams.get("name") || "Guest",
            email: email,
            phone: searchParams.get("phone") || "N/A",
            company: searchParams.get("company") || "N/A",
            quantity: searchParams.get("quantity") || "N/A",
            partNumber: searchParams.get("partNumber") || "N/A",
            description: searchParams.get("description") || "N/A",
            createdAt: new Date().toISOString(),
          })
        } else {
          setError("Failed to load order details")
        }
      } finally {
        setLoading(false)
      }
    }

    fetchOrder()
  }, [searchParams, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  if (error && !orderData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (!orderData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  const orderDate = new Date(orderData.createdAt)

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-card">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="flex items-center">
            <img
              src="/images/ubs-logo.png"
              alt="UBS Logo"
              className="h-10 w-auto"
              onError={(e) => {
                console.warn('Failed to load logo in order confirmation');
                e.currentTarget.style.display = 'none';
              }}
            />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Success Message */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <CheckCircle className="w-20 h-20 text-green-500" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-3">
              Order Confirmed!
            </h1>
            <p className="text-lg text-muted mb-2">
              Thank you for your order. We've received your request and will
              process it shortly.
            </p>
            <p className="text-sm text-muted">
              A confirmation email has been sent to{" "}
              <span className="text-primary font-semibold">{orderData.email}</span>
            </p>
          </div>

          {/* Order Details Card */}
          <div className="bg-card border border-border rounded-lg p-8 mb-8">
            <h2 className="text-xl font-bold text-white mb-6">Order Details</h2>

            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-border">
                <span className="text-muted">Order ID</span>
                <span className="text-primary font-mono text-lg font-bold">
                  {orderData.id}
                </span>
              </div>

              <div className="flex justify-between items-center py-3 border-b border-border">
                <span className="text-muted">Order Date</span>
                <span className="text-white">
                  {orderDate.toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>

              <div className="flex justify-between items-center py-3 border-b border-border">
                <span className="text-muted">Order Time</span>
                <span className="text-white">
                  {orderDate.toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  })}
                </span>
              </div>

              <div className="flex justify-between items-center py-3">
                <span className="text-muted">Confirmation Email</span>
                <span className="text-white text-sm">{orderData.email}</span>
              </div>
            </div>
          </div>

          {/* Customer Information Card */}
          <div className="bg-card border border-border rounded-lg p-8 mb-8">
            <h2 className="text-xl font-bold text-white mb-6">Customer Information</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-border">
                <span className="text-muted">Name</span>
                <span className="text-white">{orderData.name}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-border">
                <span className="text-muted">Company</span>
                <span className="text-white">{orderData.company}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-border">
                <span className="text-muted">Email</span>
                <span className="text-white text-sm">{orderData.email}</span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-muted">Phone</span>
                <span className="text-white">{orderData.phone}</span>
              </div>
            </div>
          </div>

          {/* Product Information Card */}
          <div className="bg-card border border-border rounded-lg p-8 mb-8">
            <h2 className="text-xl font-bold text-white mb-6">Product Information</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-border">
                <span className="text-muted">Part Number</span>
                <span className="text-primary font-mono font-semibold">{orderData.partNumber}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-border">
                <span className="text-muted">Description</span>
                <span className="text-white text-right max-w-xs">{orderData.description}</span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-muted">Quantity</span>
                <span className="text-white font-semibold text-lg">{orderData.quantity}</span>
              </div>
            </div>
          </div>

          {/* Cart Items if present */}
          {orderData.cartItems && orderData.cartItems.length > 0 && (
            <div className="bg-card border border-border rounded-lg p-8 mb-8">
              <h2 className="text-xl font-bold text-white mb-6">Additional Items</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-muted text-sm font-semibold">Part Number</th>
                      <th className="text-left py-3 px-4 text-muted text-sm font-semibold">Description</th>
                      <th className="text-center py-3 px-4 text-muted text-sm font-semibold">Quantity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderData.cartItems.map((item) => (
                      <tr key={item.id} className="border-b border-border hover:bg-primary/5">
                        <td className="py-3 px-4 text-white font-mono text-sm">{item.partNumber}</td>
                        <td className="py-3 px-4 text-white text-sm">{item.description}</td>
                        <td className="py-3 px-4 text-white text-center font-semibold">{item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Next Steps */}
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-primary mb-4">
              What Happens Next?
            </h3>
            <ol className="space-y-3 text-sm text-muted">
              <li className="flex items-start gap-3">
                <span className="bg-primary text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                  1
                </span>
                <span>
                  <strong className="text-white">Order Review</strong>
                  <br />
                  Our team will review your order and validate all specifications
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-primary text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                  2
                </span>
                <span>
                  <strong className="text-white">Confirmation Call</strong>
                  <br />
                  We'll contact you within 24 hours to confirm details and discuss
                  delivery
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-primary text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                  3
                </span>
                <span>
                  <strong className="text-white">Quote & Schedule</strong>
                  <br />
                  Receive a detailed quote and lead time estimate
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-primary text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                  4
                </span>
                <span>
                  <strong className="text-white">Production & Shipping</strong>
                  <br />
                  Once confirmed, your order enters production
                </span>
              </li>
            </ol>
          </div>

          {/* Contact Info */}
          <div className="bg-card border border-border rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-white mb-4">
              Need Help?
            </h3>
            <div className="space-y-3 text-sm">
              <p className="text-muted">
                For any questions about your order, please contact us:
              </p>
              <div className="flex items-center gap-2 text-primary">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                <a href="tel:18776698533" className="hover:text-white">
                  1-877-669-8533
                </a>
              </div>
              <div className="flex items-center gap-2 text-primary">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <a href="mailto:sales@uniquesys.com" className="hover:text-white">
                  sales@uniquesys.com
                </a>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-white flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                Back to Home
              </Button>
            </Link>
            <Link href="/products">
              <Button
                size="lg"
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10 flex items-center gap-2"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted">
          <p>© 2026 Unique Broadband Systems. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
