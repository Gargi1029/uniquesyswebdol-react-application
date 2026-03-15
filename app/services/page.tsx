import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Server, Cpu, Radio, Wrench, ThermometerSun, Shield, Zap, Antenna, CheckCircle } from "lucide-react"

export const metadata: Metadata = {
  title: "Engineering Services",
  description: "Custom RF engineering services including enclosure design, rack systems, thermal management, and EMC shielding for cellular, satellite, military, and industrial applications.",
  keywords: ["RF engineering services", "custom enclosure design", "thermal management", "EMC shielding", "rack systems", "satellite enclosures"],
  openGraph: {
    title: "Engineering Services | Unique Broadband Systems",
    description: "Custom RF engineering services including enclosure design, rack systems, and thermal management.",
    url: "https://uniquesys.com/services",
  },
  alternates: {
    canonical: "https://uniquesys.com/services",
  },
}

// Icon mapping
const iconMap: Record<string, any> = {
  Server,
  ThermometerSun,
  Antenna,
  Radio,
  Zap,
  Cpu,
  Wrench,
}

const getBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`
  }
  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000"
  }
  return ""
}

async function getServices() {
  try {
    const baseUrl = getBaseUrl()
    if (!baseUrl) {
      return []
    }
    const res = await fetch(`${baseUrl}/api/admin/services`, {
      cache: 'no-store'
    })
    if (!res.ok) throw new Error('Failed to fetch services')
    const data = await res.json()
    return data.filter((service: any) => service.active !== false) // Include active or unspecified
  } catch (error) {
    console.error('Failed to fetch services:', error)
    return []
  }
}

export default async function ServicesPage() {
  let dynamicServices = []
  let error = null
  
  try {
    dynamicServices = await getServices()
  } catch (e) {
    error = e
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Page Header */}
        <section className="py-12 bg-secondary/30 border-b border-border">
          <div className="container mx-auto px-4">
            <nav className="text-sm mb-4">
              <Link href="/" className="text-muted-foreground hover:text-primary">
                Home
              </Link>
              <span className="mx-2 text-muted-foreground">/</span>
              <span className="text-foreground">Services</span>
            </nav>
            <h1 className="text-3xl lg:text-4xl font-bold">
              Our <span className="text-accent">Services</span>
            </h1>
            <p className="text-muted-foreground mt-2 max-w-3xl">
              Integrated Engineering & Manufacturing Solutions for Telecom & RF Infrastructure. We provide comprehensive
              engineering design and precision manufacturing services.
            </p>
          </div>
        </section>

        {/* Services Introduction */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center mb-12">
              <p className="text-lg text-muted-foreground">
                From 5G network rollouts to satellite ground stations, we deliver reliable, high-performance solutions
                designed to meet the evolving needs of your network and RF systems. We understand the unique demands
                placed on modern telecom and RF infrastructure.
              </p>
            </div>
          </div>
        </section>

        {/* Services Grid */}
        <section className="py-8 pb-20">
          <div className="container mx-auto px-4">
            {error ? (
              <Card className="max-w-2xl mx-auto border-amber-200 bg-amber-50">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Shield className="h-12 w-12 text-amber-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">Unable to Load Services</h3>
                    <p className="text-muted-foreground mb-4">
                      We're experiencing technical difficulties loading our services. Please try refreshing the page or contact us directly.
                    </p>
                    <Link
                      href="/contact"
                      className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
                    >
                      Contact Us
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ) : dynamicServices.length === 0 ? (
              <Card className="max-w-2xl mx-auto">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-muted-foreground">No services available at this time.</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {dynamicServices.map((service: any) => {
                  const IconComponent = iconMap[service.icon] || Wrench
                  return (
                    <Card key={service.id || service.title} className="bg-card border-border hover:border-primary transition-colors">
                      <CardHeader>
                        <IconComponent className="h-10 w-10 text-primary mb-3" />
                        <CardTitle className="text-xl">{service.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">{service.description}</p>
                      <ul className="space-y-2">
                        {service.features.map((feature: string) => (
                          <li key={feature} className="flex items-start gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )
              })}
              </div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-secondary/30 border-t border-border">
          <div className="container mx-auto px-4 text-center">
            <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">Contact us today to discuss your specific project requirements</h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              Our professional service organization is available 24 hours a day, 7 days a week to ensure that all of our
              products and systems perform to our customers' highest expectations.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
            >
              Get In Touch
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
