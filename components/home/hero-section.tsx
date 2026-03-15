import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Download, Sparkles } from "lucide-react"
import { defaultSiteConfig } from "@/lib/site-config"

// Default values as fallback
const defaultHero = {
  badge: "Canadian Made Since 1990",
  title: "Advanced Broadband Solutions by",
  highlightedText: "UBS",
  description: "Providing companies and governments around the globe with unique, state of the art RF/Microwave solutions for broadcast, military, SATCOM, and medical applications.",
  ctaPrimary: { text: "View Products", link: "/products" },
  ctaSecondary: { text: "Download Catalog", link: "/downloads/UBS-Product-Catalog.pdf" },
  backgroundImage: "/industrial-rf-equipment-manufacturing-facility.jpg",
  tags: ["Amplifiers", "Modulators", "Transmitters", "GPS", "Waveguides"]
};

export function HeroSection() {
  // Use default config
  const hero = defaultSiteConfig.homepage?.hero 
    ? { ...defaultHero, ...defaultSiteConfig.homepage.hero }
    : defaultHero;

  return (
    <section 
      className="relative min-h-[85vh] sm:min-h-[80vh] flex items-center overflow-hidden"
      aria-label="Hero section - Advanced Broadband Solutions"
    >
      {/* Background with gradient overlay - decorative */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url('${hero.backgroundImage}')`,
        }}
        role="img"
        aria-label="Industrial RF equipment manufacturing facility"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-background/80" aria-hidden="true" />

      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
        aria-hidden="true"
      />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 mb-6 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{hero.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 text-balance leading-tight">
            {hero.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">{hero.highlightedText}</span>
          </h1>

          <div className="flex flex-wrap gap-2 mb-6" role="list" aria-label="Product categories">
            {hero.tags.map((item) => (
              <span
                key={item}
                role="listitem"
                className="px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent text-sm font-medium"
              >
                {item}
              </span>
            ))}
          </div>

          <p className="text-muted-foreground text-base sm:text-lg mb-8 max-w-xl leading-relaxed">
            {hero.description}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <Button
              asChild
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground h-12 px-6 text-base"
            >
              <Link href={hero.ctaPrimary.link} aria-label="Browse our RF and microwave products">
                {hero.ctaPrimary.text} <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-border hover:border-accent hover:bg-accent/10 hover:text-accent h-12 px-6 text-base bg-transparent"
            >
              <a 
                href={hero.ctaSecondary.link} 
                download="UBS-Product-Catalog.pdf"
                aria-label="Download our product catalog"
              >
                <Download className="mr-2 h-4 w-4" aria-hidden="true" /> {hero.ctaSecondary.text}
              </a>
            </Button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" aria-hidden="true" />
    </section>
  )
}
