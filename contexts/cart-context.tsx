"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface CartItem {
  id: string
  partNumber: string
  description: string
  quantity: number
  config: {
    wgSize: string
    material: string
    geometry: string
    length: string
    finish: string
    paint: string
  }
}

interface CartContextType {
  items: CartItem[]
  addItem: (item: Omit<CartItem, "id">) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  totalItems: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

const CART_COOKIE_NAME = "ubs-cart"

// Helper function to set cookie
function setCartCookie(items: CartItem[]) {
  try {
    const cartData = JSON.stringify(items)
    // Set cookie with 30-day expiration
    const expirationDate = new Date()
    expirationDate.setDate(expirationDate.getDate() + 30)
    document.cookie = `${CART_COOKIE_NAME}=${encodeURIComponent(cartData)};path=/;expires=${expirationDate.toUTCString()};SameSite=Lax`
  } catch (error) {
    console.error("Failed to set cart cookie:", error)
  }
}

// Helper function to get cookie
function getCartCookie(): CartItem[] {
  try {
    const name = CART_COOKIE_NAME + "="
    const decodedCookie = decodeURIComponent(document.cookie)
    const cookieArray = decodedCookie.split(";")
    
    for (let cookie of cookieArray) {
      cookie = cookie.trim()
      if (cookie.indexOf(name) === 0) {
        const cartData = cookie.substring(name.length, cookie.length)
        return JSON.parse(cartData) as CartItem[]
      }
    }
  } catch (error) {
    console.error("Failed to get cart cookie:", error)
  }
  return []
}

// Helper function to clear cookie
function clearCartCookie() {
  try {
    document.cookie = `${CART_COOKIE_NAME}=;path=/;expires=Thu, 01 Jan 1970 00:00:00 UTC;`
  } catch (error) {
    console.error("Failed to clear cart cookie:", error)
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isInitialized, setIsInitialized] = useState(false)

  // Load cart from cookies on mount
  useEffect(() => {
    const savedItems = getCartCookie()
    setItems(savedItems)
    setIsInitialized(true)
  }, [])

  // Save to cookie whenever items change
  useEffect(() => {
    if (isInitialized) {
      setCartCookie(items)
    }
  }, [items, isInitialized])

  const addItem = (item: Omit<CartItem, "id">) => {
    const id = `${item.partNumber}-${Date.now()}`
    setItems((prev) => [...prev, { ...item, id }])
  }

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const updateQuantity = (id: string, quantity: number) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item)))
  }

  const clearCart = () => {
    setItems([])
    clearCartCookie()
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)

  // Only render when initialized to avoid hydration mismatch
  if (!isInitialized) {
    return null
  }

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
