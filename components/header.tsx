"use client"

import Link from "next/link"
import { useState, useEffect, useCallback } from "react"
import { Menu, X, Phone, Mail, ShoppingCart, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/contexts/cart-context"
import { CartDrawer } from "@/components/cart/cart-drawer"
import { cn } from "@/lib/utils"

const navigation = [
  { name: "Home", href: "/", ariaLabel: "Go to homepage" },
  { name: "Products", href: "/products", ariaLabel: "Browse RF & Microwave products" },
  { name: "Search", href: "/search", ariaLabel: "Search all products" },
  { name: "Services", href: "/services", ariaLabel: "View our engineering services" },
  { name: "About Us", href: "/about", ariaLabel: "Learn about UBS" },
  { name: "Contact Us", href: "/contact", ariaLabel: "Contact our team" },
  { name: "Careers", href: "/careers", ariaLabel: "View career opportunities" },
  { name: "Downloads", href: "/downloads", ariaLabel: "Download product resources" },
]

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { totalItems } = useCart()

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 10)
  }, [])

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [handleScroll])

  return (
    <>
      <header
        role="banner"
        id="navigation"
        className={cn(
          "sticky top-0 z-50 w-full transition-all duration-300",
          scrolled
            ? "bg-background/80 backdrop-blur-xl border-b border-border/50 shadow-lg shadow-background/20"
            : "bg-background border-b border-border",
        )}
        aria-label="Main site header"
      >
        <div className="bg-secondary/30 py-1.5 sm:py-2 border-b border-border/50">
          <div className="container mx-auto flex items-center justify-between px-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <img
                  src="https://flagcdn.com/w40/ca.png"
                  alt="Canadian Flag - Canadian Made Products"
                  width={20}
                  height={14}
                  className="rounded-sm"
                  loading="lazy"
                />
                <span className="hidden sm:inline text-xs text-muted-foreground">Canadian Made</span>
              </div>
              <span className="text-[10px] sm:text-xs text-accent font-semibold" aria-label="CAGE Code: L0LD9">CAGE CODE: L0LD9</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <a
                href="tel:18776698533"
                className="flex items-center gap-1 text-[10px] sm:text-xs text-muted-foreground hover:text-primary transition-colors"
                aria-label="Call us at 1-877-669-8533"
              >
                <Phone className="h-3 w-3" aria-hidden="true" />
                <span className="hidden xs:inline">1-877-669-8533</span>
              </a>
              <a
                href="mailto:sales@uniquesys.com"
                className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                aria-label="Email us at sales@uniquesys.com"
              >
                <Mail className="h-3 w-3" aria-hidden="true" />
                sales@uniquesys.com
              </a>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <Link href="/" className="flex items-center shrink-0" aria-label="UBS - Unique Broadband Systems Homepage">
              <img
                src="/images/ubs-logo.png"
                alt="UBS - Unique Broadband Systems Logo"
                className="h-10 sm:h-12 w-auto"
                width={120}
                height={48}
              />
            </Link>

            <nav className="hidden lg:flex items-center gap-0.5" role="navigation" aria-label="Main navigation">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="px-3 xl:px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-lg transition-all duration-200"
                  aria-label={item.ariaLabel}
                >
                  {item.name}
                </Link>
              ))}
              <Link
                href="/search"
                className="inline-flex items-center justify-center h-10 w-10 rounded-lg text-muted-foreground hover:text-primary hover:bg-secondary/50 transition-colors"
                aria-label="Search products"
              >
                <Search className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="relative ml-2 text-muted-foreground hover:text-primary hover:bg-secondary/50"
                onClick={() => setCartOpen(true)}
                aria-label={`Open shopping cart${totalItems > 0 ? `, ${totalItems} items` : ''}`}
              >
                <ShoppingCart className="h-5 w-5" aria-hidden="true" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-accent text-accent-foreground text-xs flex items-center justify-center font-bold animate-in zoom-in duration-200" aria-hidden="true">
                    {totalItems}
                  </span>
                )}
              </Button>
            </nav>

            <div className="flex items-center gap-1 lg:hidden">
              <Link
                href="/search"
                className="inline-flex items-center justify-center h-10 w-10 rounded-lg text-foreground hover:bg-secondary/50 transition-colors"
                aria-label="Search products"
              >
                <Search className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="relative h-10 w-10 text-foreground hover:bg-secondary/50"
                onClick={() => setCartOpen(true)}
                aria-label={`Open shopping cart${totalItems > 0 ? `, ${totalItems} items` : ''}`}
              >
                <ShoppingCart className="h-5 w-5" aria-hidden="true" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-accent text-accent-foreground text-xs flex items-center justify-center font-bold" aria-hidden="true">
                    {totalItems}
                  </span>
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 text-foreground hover:bg-secondary/50"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
              </Button>
            </div>
          </div>

          <div
            id="mobile-navigation"
            className={cn(
              "lg:hidden overflow-hidden transition-all duration-300 ease-out",
              mobileMenuOpen ? "max-h-[400px] opacity-100" : "max-h-0 opacity-0",
            )}
            aria-hidden={!mobileMenuOpen}
          >
            <nav className="py-4 space-y-1 border-t border-border/50" role="navigation" aria-label="Mobile navigation">
              {navigation.map((item, index) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="block px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-lg transition-colors active:bg-secondary"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ animationDelay: `${index * 50}ms` }}
                  aria-label={item.ariaLabel}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  )
}
