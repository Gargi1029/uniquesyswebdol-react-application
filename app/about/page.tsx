import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle, Globe, Award, Users, Lightbulb } from "lucide-react"
import { AboutImage } from "@/components/about/about-image"

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about Unique Broadband Systems - Canadian leader in RF/Microwave solutions since 1990. ISO 9001:2015 certified, ITAR compliant, serving broadcast, military, SATCOM, and medical industries worldwide.",
  keywords: ["about UBS", "RF manufacturer Canada", "ISO 9001 RF", "ITAR compliant", "microwave solutions company"],
  openGraph: {
    title: "About Us | Unique Broadband Systems",
    description: "Canadian leader in RF/Microwave solutions since 1990. ISO 9001:2015 certified.",
    url: "https://uniquesys.com/about",
  },
  alternates: {
    canonical: "https://uniquesys.com/about",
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

// Fetch about data from backend
async function getAboutData() {
  const fallbackData = {
    companyName: "Unique Broadband Systems",
    tagline: "A DOL Technologies Inc. Company",
    description: "Unique Broadband Systems a DOL Technologies Inc. Company (or UBS) is a Canadian multinational, privately owned and operated company that specializes in design and manufacturing of complete digital transmission systems as well as individual components for digital audio and video broadcasting.",
    history: "With its head office and the main manufacturing facilities located in Canada, UBS has been in business since 1990 and was trading on the Toronto Stock Exchange until 2003 when management bought the manufacturing and technology development assets.",
    strengths: ["Broadcast", "Instrumentation & Scientific", "Military (TACAN)/Radar", "SATCOM"],
    focusAreas: [
      "GaN / GaAs / LDMOS-based high power indoor and outdoor amplifier systems",
      "Solid state amplifier modules",
      "Satellite/ Terrestrial SFN & MFN Solution",
      "Adaptive pre correction for power amplifier linearization",
      "Digital Modulation solution for all key international standards",
      "Passives components including waveguide, Couplers, filters",
      "Military RF and Calibration equipments (TACAN (IFF) and UHF Amplifier)",
      "Mobile digital television and radio broadcasting equipments",
    ],
    standards: [
      "ISO9001 Quality Assurance Program",
      "Safety standard: IEC60950",
      "EMI/EMC standard: MIL-STD-461E",
      "Operating Shock & Vibration: Mil-Std-810F",
      "European Standard ETSI EN 300 753",
      "Acceptability Standard IPC-A-610",
      "Phase Noise specification: IESS 308/309",
    ],
  }

  try {
    const baseUrl = getBaseUrl()
    if (!baseUrl) {
      return fallbackData
    }
    const response = await fetch(`${baseUrl}/api/admin/about`, {
      cache: 'no-store',
    });
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Failed to fetch about data:', error);
  }
  
  // Fallback data
  return fallbackData;
}

export default async function AboutPage() {
  const aboutData = await getAboutData();
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main id="main-content" className="flex-1" role="main">
        {/* Page Header */}
        <section className="py-12 bg-secondary/30 border-b border-border">
          <div className="container mx-auto px-4">
            <nav className="text-sm mb-4" aria-label="Breadcrumb">
              <Link href="/" className="text-muted-foreground hover:text-primary">
                Home
              </Link>
              <span className="mx-2 text-muted-foreground" aria-hidden="true">/</span>
              <span className="text-foreground" aria-current="page">About Us</span>
            </nav>
            <h1 className="text-3xl lg:text-4xl font-bold">
              About <span className="text-accent">Unique Broadband Systems</span>
            </h1>
          </div>
        </section>

        {/* Company Overview */}
        <section className="py-16" aria-labelledby="company-overview">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 id="company-overview" className="text-2xl font-bold mb-4">{aboutData.tagline}</h2>
                <div className="space-y-4 text-muted-foreground">
                  <p>{aboutData.description}</p>
                  <p>{aboutData.history}</p>
                </div>
              </div>
              <AboutImage />
            </div>
          </div>
        </section>

        {/* Key Highlights */}
        <section className="py-16 bg-secondary/20" aria-labelledby="key-highlights">
          <div className="container mx-auto px-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-card border-border text-center">
                <CardContent className="pt-6">
                  <Lightbulb className="h-10 w-10 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Strong R&D Focus</h3>
                  <p className="text-sm text-muted-foreground">
                    Well-known worldwide for research and development excellence
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border text-center">
                <CardContent className="pt-6">
                  <Globe className="h-10 w-10 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Global Presence</h3>
                  <p className="text-sm text-muted-foreground">Subsidiaries across promising markets worldwide</p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border text-center">
                <CardContent className="pt-6">
                  <Award className="h-10 w-10 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Tradition of Excellence</h3>
                  <p className="text-sm text-muted-foreground">Uncompromising approach to state-of-the-art equipment</p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border text-center">
                <CardContent className="pt-6">
                  <Users className="h-10 w-10 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Since 1990</h3>
                  <p className="text-sm text-muted-foreground">Over 35 years of industry experience</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Our Strength */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold mb-8">
              Our <span className="text-accent">Strength</span>
            </h2>
            <div className="grid lg:grid-cols-2 gap-12">
              <div>
                <p className="text-muted-foreground mb-6">
                  While UBS has a very comprehensive and highly competitive product line which it continues to expand,
                  the primary focus has always been on customization of design and production to address the specific
                  needs of its clients in the following sectors:
                </p>
                <div className="grid grid-cols-2 gap-3 mb-8">
                  {aboutData.strengths.map((item: string) => (
                    <div key={item} className="flex items-center gap-2 p-3 bg-secondary/30 rounded-lg">
                      <CheckCircle className="h-4 w-4 text-accent" />
                      <span className="text-sm font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Focus Areas:</h3>
                <ul className="space-y-2">
                  {aboutData.focusAreas.map((area: string) => (
                    <li key={area} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      {area}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Standards */}
        <section className="py-16 bg-secondary/20">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold mb-8">
              Standards & <span className="text-accent">Certifications</span>
            </h2>
            <p className="text-muted-foreground mb-6 max-w-3xl">
              At UBS we pay close attention to following related safety, quality, government, and industry standards:
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {aboutData.standards.map((standard: string) => (
                <div key={standard} className="flex items-center gap-2 p-4 bg-card border border-border rounded-lg">
                  <Award className="h-5 w-5 text-accent flex-shrink-0" />
                  <span className="text-sm">{standard}</span>
                </div>
              ))}
            </div>
            <div className="mt-8 p-4 bg-secondary/30 rounded-lg border border-border">
              <p className="text-sm text-muted-foreground">
                Our professional service organization is available 24 hours a day, 7 days a week to ensure that all of
                our products and systems perform to our customers' highest expectations. Tariff free under the USMCA.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
