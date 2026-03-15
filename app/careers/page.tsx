import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Briefcase, MapPin, Clock, Mail } from "lucide-react"

export const metadata: Metadata = {
  title: "Careers",
  description: "Join the Unique Broadband Systems team. Explore career opportunities in RF engineering, mechanical design, and production in Barrie, Ontario, Canada.",
  keywords: ["RF engineer jobs", "careers Canada", "microwave engineering jobs", "Barrie jobs", "manufacturing careers"],
  openGraph: {
    title: "Careers | Unique Broadband Systems",
    description: "Join our team. Explore career opportunities in RF engineering and manufacturing.",
    url: "https://uniquesys.com/careers",
  },
  alternates: {
    canonical: "https://uniquesys.com/careers",
  },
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

async function getCareers() {
  try {
    const baseUrl = getBaseUrl()
    if (!baseUrl) {
      return []
    }
    const res = await fetch(`${baseUrl}/api/admin/careers`, {
      cache: 'no-store'
    })
    if (!res.ok) throw new Error('Failed to fetch careers')
    const data = await res.json()
    return data.filter((job: any) => job.active === true || job.status === 'active')
  } catch (error) {
    console.error('Failed to fetch careers:', error)
    return []
  }
}

export default async function CareersPage() {
  let dynamicJobs = []
  let error = null
  
  try {
    dynamicJobs = await getCareers()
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
              <span className="text-foreground">Careers</span>
            </nav>
            <h1 className="text-3xl lg:text-4xl font-bold">
              Join Our <span className="text-accent">Team</span>
            </h1>
            <p className="text-muted-foreground mt-2">
              Build your career with a global leader in broadband communications
            </p>
          </div>
        </section>

        {/* Current Openings */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold mb-8">Current Openings</h2>
            {error ? (
              <Card className="max-w-2xl mx-auto border-amber-200 bg-amber-50">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Briefcase className="h-12 w-12 text-amber-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">Unable to Load Job Openings</h3>
                    <p className="text-muted-foreground mb-4">
                      We're experiencing technical difficulties loading our current openings. Please check back later or email us directly.
                    </p>
                    <Button asChild>
                      <a href="mailto:careers@uniquesys.com">careers@uniquesys.com</a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : dynamicJobs.length === 0 ? (
              <Card className="max-w-2xl mx-auto">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">No Current Openings</h3>
                    <p className="text-muted-foreground mb-4">
                      We don't have any open positions at the moment, but we're always interested in hearing from talented individuals.
                    </p>
                    <Button asChild>
                      <a href="mailto:careers@uniquesys.com">Send Your Resume</a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dynamicJobs.map((job: any) => (
                  <Card key={job.id || job.title} className="bg-card border-border hover:border-primary transition-colors">
                    <CardHeader>
                      <CardTitle className="flex items-start gap-3">
                        <Briefcase className="h-5 w-5 text-primary mt-1" />
                        {job.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" /> {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" /> {job.type}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">{job.description}</p>
                      <Button asChild variant="outline" size="sm">
                        <a href="mailto:careers@uniquesys.com">Apply Now</a>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Contact for Careers */}
        <section className="py-16 bg-secondary/20">
          <div className="container mx-auto px-4 text-center">
            <Mail className="h-12 w-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">Don't see a position that fits?</h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              We're always looking for talented individuals. Send your resume to our HR team.
            </p>
            <Button asChild>
              <a href="mailto:careers@uniquesys.com">careers@uniquesys.com</a>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
