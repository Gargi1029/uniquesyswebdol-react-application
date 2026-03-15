import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { HeroSection } from "@/components/home/hero-section"
import { ClientLogos } from "@/components/home/client-logos"
import { AboutSection } from "@/components/home/about-section"
import { ProductCategories } from "@/components/home/product-categories"
import { IndustriesSection } from "@/components/home/industries-section"
import { StructuredData } from "@/components/StructuredData"
import { generateOrganizationSchema, generateWebsiteSchema } from "@/lib/seo-utils"

export default function HomePage() {
  return (
    <>
      <StructuredData data={generateOrganizationSchema()} />
      <StructuredData data={generateWebsiteSchema()} />
      
      <div className="min-h-screen flex flex-col">
        <Header />
        <main id="main-content" className="flex-1" role="main">
          <HeroSection />
          <ClientLogos />
          <AboutSection />
          <ProductCategories />
          <IndustriesSection />
        </main>
        <Footer />
      </div>
    </>
  )
}
