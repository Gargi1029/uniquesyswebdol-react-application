"use client"

import Image from "next/image"

// =============================================================================
// CLIENT DATA
// =============================================================================
// Organized by industry sector for easy maintenance
// Each client has: name (display), logo (path), and sector (category)

interface Client {
  name: string
  logo: string
  sector: "defense" | "telecom" | "electronics" | "aerospace"
}

const clients: Client[] = [
  // Defense & Aerospace
  { name: "L3Harris", logo: "/logos/harris.svg", sector: "defense" },
  { name: "Raytheon", logo: "/logos/raytheon.svg", sector: "defense" },
  { name: "Lockheed Martin", logo: "/logos/lockheed-martin.svg", sector: "aerospace" },
  { name: "Northrop Grumman", logo: "/logos/northrop-grumman.svg", sector: "aerospace" },
  { name: "Boeing", logo: "/logos/boeing.svg", sector: "aerospace" },
  { name: "BAE Systems", logo: "/logos/bae-systems.svg", sector: "defense" },
  { name: "Thales", logo: "/logos/thales.svg", sector: "defense" },
  
  // Telecommunications
  { name: "Bell", logo: "/logos/bell.svg", sector: "telecom" },
  { name: "Rogers", logo: "/logos/rogers.svg", sector: "telecom" },
  { name: "Nokia (Alcatel-Lucent)", logo: "/logos/alcatel.svg", sector: "telecom" },
  
  // Electronics & Healthcare
  { name: "Panasonic", logo: "/logos/panasonic.svg", sector: "electronics" },
  { name: "Sony", logo: "/logos/sony.svg", sector: "electronics" },
  { name: "GE Healthcare", logo: "/logos/ge-healthcare.svg", sector: "electronics" },
  { name: "Honeywell", logo: "/logos/honeywell.svg", sector: "electronics" },
]

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function ClientLogos() {
  return (
    <section 
      className="py-8 sm:py-12 bg-secondary/20 border-y border-border/50 overflow-hidden"
      aria-label="Trusted clients and partners"
    >
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <p className="text-center text-xs uppercase tracking-widest text-muted-foreground mb-6 sm:mb-8">
          Trusted by Industry Leaders
        </p>

        {/* Logo Carousel Container */}
        <div className="relative">
          {/* Scrollable Logo Row */}
          <div 
            className="flex items-center justify-start sm:justify-center gap-8 sm:gap-10 lg:gap-12 
                       overflow-x-auto pb-2 sm:pb-0 scrollbar-hide sm:flex-wrap"
          >
            {clients.map((client) => (
              <ClientLogo key={client.name} client={client} />
            ))}
          </div>

          {/* Mobile Scroll Fade Indicators */}
          <ScrollFadeLeft />
          <ScrollFadeRight />
        </div>
      </div>
    </section>
  )
}

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

/**
 * Individual client logo with hover effects
 */
function ClientLogo({ client }: { client: Client }) {
  return (
    <div
      className="relative h-8 sm:h-10 w-28 sm:w-32 shrink-0 
                 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 
                 transition-all duration-300 ease-in-out"
      title={client.name}
    >
      <Image
        src={client.logo}
        alt={`${client.name} logo`}
        fill
        className="object-contain"
        sizes="(max-width: 640px) 112px, 128px"
        onError={(e) => {
          console.warn(`Failed to load logo for ${client.name}`);
          e.currentTarget.style.display = 'none';
        }}
      />
    </div>
  )
}

/**
 * Left fade gradient for mobile scroll indication
 */
function ScrollFadeLeft() {
  return (
    <div 
      className="absolute left-0 top-0 bottom-2 w-8 
                 bg-gradient-to-r from-secondary/20 to-transparent 
                 pointer-events-none sm:hidden" 
      aria-hidden="true"
    />
  )
}

/**
 * Right fade gradient for mobile scroll indication
 */
function ScrollFadeRight() {
  return (
    <div 
      className="absolute right-0 top-0 bottom-2 w-8 
                 bg-gradient-to-l from-secondary/20 to-transparent 
                 pointer-events-none sm:hidden" 
      aria-hidden="true"
    />
  )
}
