import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Phone, Mail, MapPin, Clock } from "lucide-react"
import ContactForm from "@/components/contact/ContactForm"

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Unique Broadband Systems for technical support, sales inquiries, or career opportunities. Available 24/7.",
  keywords: ["contact UBS", "RF support", "sales inquiry", "technical support"],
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

// Fetch contact data from backend
async function getContactData() {
  const fallbackData = {
    companyName: "Unique Broadband Systems",
    headquarters: {
      address: "230 Bayview Drive Unit 16",
      city: "Barrie",
      province: "Ontario",
      postalCode: "L4N 4Y8",
      country: "Canada"
    },
    phone: {
      main: "+1 (705) 722-5683",
      tollFree: "1-877-669-8533"
    },
    email: {
      sales: "sales@uniquesys.com",
      support: "support@uniquesys.com"
    },
    hours: {
      weekdays: "24 hours a day, 7 days a week",
      weekend: "Available"
    }
  };

  try {
    const baseUrl = getBaseUrl()
    if (!baseUrl) {
      return fallbackData
    }
    const response = await fetch(`${baseUrl}/api/admin/contact`, {
      cache: 'no-store',
    });
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Failed to fetch contact data:', error);
  }
  
  // Fallback data
  return fallbackData;
}

export default async function ContactPage() {
  const contactData = await getContactData();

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
              <span className="text-foreground">Contact Us</span>
            </nav>
            <h1 className="text-3xl lg:text-4xl font-bold">
              Contact <span className="text-accent">Us</span>
            </h1>
            <p className="text-muted-foreground mt-2">
              Get in touch with our team for sales, technical support, or inquiries
            </p>
          </div>
        </section>

        {/* Contact Content */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12">
              {/* Contact Information */}
              <div>
                <h2 className="text-2xl font-bold mb-6">Get In Touch</h2>

                <div className="space-y-6 mb-8">
                  <Card className="bg-card border-border">
                    <CardContent className="flex items-start gap-4 p-6">
                      <MapPin className="h-6 w-6 text-primary flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold mb-1">Address</h3>
                        <p className="text-muted-foreground">
                          {contactData.headquarters.address}
                          <br />
                          {contactData.headquarters.city}, {contactData.headquarters.province} {contactData.headquarters.postalCode}
                          <br />
                          {contactData.headquarters.country}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardContent className="flex items-start gap-4 p-6">
                      <Phone className="h-6 w-6 text-primary flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold mb-1">Phone</h3>
                        <p className="text-muted-foreground">
                          Phone: {contactData.phone.main}
                          <br />
                          Toll Free: <span className="text-accent">{contactData.phone.tollFree}</span>
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardContent className="flex items-start gap-4 p-6">
                      <Mail className="h-6 w-6 text-primary flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold mb-1">Email</h3>
                        <p className="text-muted-foreground">
                          Sales:
                          <br />
                          <a href={`mailto:${contactData.email.sales}`} className="text-primary hover:underline">
                            {contactData.email.sales}
                          </a>
                          <br />
                          Support:
                          <br />
                          <a href={`mailto:${contactData.email.support}`} className="text-primary hover:underline">
                            {contactData.email.support}
                          </a>
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardContent className="flex items-start gap-4 p-6">
                      <Clock className="h-6 w-6 text-primary flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold mb-1">Service Availability</h3>
                        <p className="text-muted-foreground">
                          Our professional service organization is available
                          <br />
                          <span className="text-accent font-semibold">{contactData.hours.weekdays}</span>
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Google Map */}
                <div className="rounded-lg overflow-hidden border border-border h-80 grayscale">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2856.5!2d-79.6898!3d44.3801!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882aa3c35d9d6a7b%3A0x1234567890abcdef!2s230%20Bayview%20Dr%2C%20Barrie%2C%20ON%20L4N%204Y8%2C%20Canada!5e0!3m2!1sen!2sca!4v1705180000000!5m2!1sen!2sca"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="UBS Location - 230 Bayview Drive, Barrie, ON"
                  />
                </div>
              </div>

              {/* Contact Form */}
              <div>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
