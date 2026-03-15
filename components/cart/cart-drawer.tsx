"use client"

import type React from "react"
import { useState, useRef, useEffect, useCallback } from "react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/contexts/cart-context"
import { Trash2, Plus, Minus, CheckCircle, Loader2, ShoppingBag, AlertCircle, RefreshCw } from "lucide-react"

// Simple math CAPTCHA for bot protection
interface CaptchaChallenge {
  question: string
  answer: number
}

function generateCaptcha(): CaptchaChallenge {
  const operations = ['+', '-', '×']
  const op = operations[Math.floor(Math.random() * operations.length)]
  let num1: number, num2: number, answer: number
  
  switch (op) {
    case '+':
      num1 = Math.floor(Math.random() * 20) + 1
      num2 = Math.floor(Math.random() * 20) + 1
      answer = num1 + num2
      break
    case '-':
      num1 = Math.floor(Math.random() * 20) + 10
      num2 = Math.floor(Math.random() * num1)
      answer = num1 - num2
      break
    case '×':
      num1 = Math.floor(Math.random() * 10) + 1
      num2 = Math.floor(Math.random() * 10) + 1
      answer = num1 * num2
      break
    default:
      num1 = 5
      num2 = 3
      answer = 8
  }
  
  return { question: `${num1} ${op} ${num2} = ?`, answer }
}

interface CartDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const { items, removeItem, updateQuantity, clearCart, totalItems } = useCart()
  const [showOrderForm, setShowOrderForm] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    address: "",
    message: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [orderId, setOrderId] = useState<string | null>(null)
  
  // CAPTCHA state
  const [captcha, setCaptcha] = useState<CaptchaChallenge>(() => generateCaptcha())
  const [captchaInput, setCaptchaInput] = useState("")
  const [captchaError, setCaptchaError] = useState(false)
  
  const refreshCaptcha = useCallback(() => {
    setCaptcha(generateCaptcha())
    setCaptchaInput("")
    setCaptchaError(false)
  }, [])
  
  // Reset captcha when form opens
  useEffect(() => {
    if (showOrderForm) {
      refreshCaptcha()
    }
  }, [showOrderForm, refreshCaptcha])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setCaptchaError(false)
    
    // Validate CAPTCHA
    if (parseInt(captchaInput) !== captcha.answer) {
      setCaptchaError(true)
      refreshCaptcha()
      return
    }
    
    setIsSubmitting(true)

    try {
      // Submit order to API
      const response = await fetch('/api/orders/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          address: formData.address,
          message: formData.message,
          partNumber: items[0]?.partNumber || 'MULTI-ITEM',
          description: items.length === 1 
            ? items[0]?.description 
            : `Order with ${items.length} items`,
          quantity: items.reduce((sum, item) => sum + item.quantity, 0).toString(),
          cartItems: items.map(item => ({
            id: item.id,
            partNumber: item.partNumber,
            description: item.description,
            quantity: item.quantity,
            config: item.config || {}
          }))
        })
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit order')
      }
      
      setOrderId(data.orderId)
      setIsSuccess(true)

      setTimeout(() => {
        setIsSuccess(false)
        setShowOrderForm(false)
        clearCart()
        onOpenChange(false)
        setFormData({
          name: "",
          email: "",
          phone: "",
          company: "",
          address: "",
          message: "",
        })
        setOrderId(null)
      }, 4000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit order')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-lg">
          <div className="flex flex-col items-center justify-center h-full">
            <CheckCircle className="h-20 w-20 text-green-500 mb-4" />
            <h3 className="text-2xl font-semibold mb-2">Order Submitted!</h3>
            {orderId && (
              <p className="font-mono text-sm bg-secondary px-3 py-1 rounded mb-3">
                Order ID: {orderId}
              </p>
            )}
            <p className="text-muted-foreground text-center">
              Thank you for your order. A confirmation email has been sent to your email address.
              Our sales team will contact you shortly.
            </p>
          </div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col p-0">
        <SheetHeader className="px-6 pt-6 pb-4">
          <SheetTitle className="flex items-center gap-3 text-xl">
            <ShoppingBag className="h-6 w-6" />
            {showOrderForm ? "Complete Your Order" : `Your Cart (${totalItems})`}
          </SheetTitle>
          <SheetDescription className="text-sm">
            {showOrderForm
              ? "Fill in your details to receive a quote"
              : "Review your selected products before placing an order"}
          </SheetDescription>
        </SheetHeader>

        {!showOrderForm ? (
          <>
            {/* Cart Items */}
            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground px-6">
                <ShoppingBag className="h-16 w-16 mb-4 opacity-20" />
                <p className="font-medium">Your cart is empty</p>
                <p className="text-sm">Add products from the configurator</p>
              </div>
            ) : (
              <ScrollArea className="flex-1 border-t border-b">
                <div className="px-6 py-4 space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="p-4 bg-secondary/40 rounded-lg border border-border/60 hover:border-border transition-colors">
                      <div className="flex justify-between items-start gap-3 mb-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-mono text-sm font-bold text-accent">{item.partNumber}</p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-snug">{item.description}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                          onClick={() => removeItem(item.id)}
                          title="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">Quantity</span>
                        <div className="flex items-center gap-1 bg-background rounded-md border border-border">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-9 w-9 p-0 hover:bg-secondary"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            title="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-12 text-center text-sm font-semibold">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-9 w-9 p-0 hover:bg-secondary"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            title="Increase quantity"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}

            {items.length > 0 && (
              <>
                <div className="px-6 py-4 space-y-4 border-t">
                  <div className="flex justify-between items-center bg-secondary/30 rounded-lg p-4">
                    <span className="text-sm font-medium text-muted-foreground">Total Items in Cart:</span>
                    <span className="text-lg font-bold text-accent">{totalItems}</span>
                  </div>
                  <Button className="w-full h-11 font-semibold" onClick={() => setShowOrderForm(true)}>
                    Proceed to Order
                  </Button>
                  <Button variant="outline" className="w-full h-11" onClick={clearCart}>
                    Clear Cart
                  </Button>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            {/* Order Form */}
            <ScrollArea className="flex-1 border-b">
              <form id="order-form" onSubmit={handleSubmit} className="px-6 py-4 space-y-5">
                {/* Order Summary */}
                <div className="space-y-3">
                  <p className="text-sm font-bold">Order Summary</p>
                  <div className="p-4 bg-secondary/20 rounded-lg border border-border space-y-2">
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center text-xs">
                        <span className="font-mono font-semibold text-accent">{item.partNumber}</span>
                        <span className="text-muted-foreground">Qty: {item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="my-2" />

                {/* Contact Information Section */}
                <div className="space-y-4">
                  <p className="text-sm font-bold">Contact Information</p>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-sm font-medium">Full Name *</Label>
                      <Input
                        id="name"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="John Doe"
                        className="h-10"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-medium">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="john@company.com"
                        className="h-10"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-medium">Phone Number *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+1 (555) 000-0000"
                        className="h-10"
                      />
                    </div>
                  </div>
                </div>

                <Separator className="my-2" />

                {/* Shipping Information Section */}
                <div className="space-y-4">
                  <p className="text-sm font-bold">Shipping Information</p>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="company" className="text-sm font-medium">Company Name *</Label>
                      <Input
                        id="company"
                        required
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        placeholder="Company Inc."
                        className="h-10"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address" className="text-sm font-medium">Shipping Address *</Label>
                      <Textarea
                        id="address"
                        required
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="123 Main St, City, State, ZIP, Country"
                        rows={3}
                        className="resize-none"
                      />
                    </div>
                  </div>
                </div>

                <Separator className="my-2" />

                {/* Additional Information Section */}
                <div className="space-y-3">
                  <Label htmlFor="message" className="text-sm font-bold">Additional Notes (Optional)</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Any specific requirements, questions, or delivery instructions..."
                    rows={3}
                    className="resize-none text-sm"
                  />
                </div>
                
                {/* CAPTCHA Verification */}
                <div className="space-y-3 p-4 bg-secondary/20 rounded-lg border border-border">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="captcha" className="text-sm font-semibold flex items-center gap-2">
                      <span>🔒 Security Verification</span>
                    </Label>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm"
                      onClick={refreshCaptcha}
                      className="h-8 w-8 p-0 hover:bg-secondary"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-3">
                    <div className="text-center">
                      <div className="bg-background inline-block px-4 py-3 rounded border-2 border-border font-mono text-base font-bold">
                        {captcha.question}
                      </div>
                    </div>
                    <Input
                      id="captcha"
                      type="number"
                      required
                      value={captchaInput}
                      onChange={(e) => {
                        setCaptchaInput(e.target.value)
                        setCaptchaError(false)
                      }}
                      placeholder="Your answer"
                      className={`h-10 text-center text-lg font-semibold ${captchaError ? 'border-destructive focus:border-destructive' : ''}`}
                    />
                  </div>
                  {captchaError && (
                    <p className="text-xs text-destructive flex items-center gap-2 bg-destructive/10 p-2 rounded">
                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                      Incorrect answer. Please try again.
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Please solve this simple math problem to verify you&apos;re human.
                  </p>
                </div>
                
                {/* Error Message */}
                {error && (
                  <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
                    <p className="text-sm text-destructive flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 flex-shrink-0" />
                      {error}
                    </p>
                  </div>
                )}
              </form>
            </ScrollArea>

            <div className="px-6 py-4 space-y-3 border-t">
              <Button type="submit" form="order-form" className="w-full h-11 font-semibold" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting Order...
                  </>
                ) : (
                  "Submit Order Request"
                )}
              </Button>
              <Button variant="outline" className="w-full h-11" onClick={() => setShowOrderForm(false)}>
                Back to Cart
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
