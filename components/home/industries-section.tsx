'use client';

import Link from "next/link"
import { ArrowRight } from "lucide-react"

const industries = [
  {
    name: "SATCOM",
    description: "Indoor/Outdoor Solid State Power Amplifiers, SSPA, Power Modules & Frequency Conversion Products...",
    image: "/images/industries/satcom-satellite-dish.jpg",
  },
  {
    name: "Broadcast",
    description: "GPS/GNONASS Receivers, Distribution, Terrestrial Transmission Equipment...",
    image: "/images/industries/broadcast-tower-antenna.jpg",
  },
  {
    name: "Medical & Scientific",
    description: "Magnetic Resonance Imaging (MRI) Amplifiers...",
    image: "/images/industries/medical-mri-equipment.jpg",
  },
  {
    name: "Military & Radar",
    description: "IFF & TACAN, UHF Solid State Power Amplifiers",
    image: "/images/industries/military-radar-system.jpg",
  },
]

export function IndustriesSection() {
  return (
    <section className="py-16 sm:py-20 lg:py-24">
      <div className="container mx-auto px-4">
        <div className="mb-8 sm:mb-12">
          <p className="text-primary text-sm font-semibold tracking-wider uppercase mb-2">Industries We Serve</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold">Industries</h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {industries.map((industry) => (
            <Link
              key={industry.name}
              href="/products"
              className="group flex flex-col sm:flex-row gap-4 sm:gap-6 p-4 sm:p-5 rounded-xl bg-card border border-border hover:border-primary/50 transition-all duration-300"
            >
              <div className="relative w-full sm:w-40 lg:w-48 aspect-video sm:aspect-square shrink-0 rounded-lg overflow-hidden bg-secondary/30">
                <img
                  src={industry.image || "/placeholder.svg"}
                  alt={industry.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    console.warn(`Failed to load image for ${industry.name}`);
                    e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23e5e7eb' width='100' height='100'/%3E%3C/svg%3E";
                  }}
                />
              </div>

              {/* Content */}
              <div className="flex-1 flex flex-col justify-center">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg sm:text-xl font-semibold italic group-hover:text-primary transition-colors">
                    {industry.name}
                  </h3>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{industry.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
