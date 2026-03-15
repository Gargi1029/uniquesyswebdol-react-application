import Link from "next/link"
import { Phone, Mail, MapPin, ArrowUpRight, Linkedin, Twitter, Facebook, Youtube, Instagram } from "lucide-react"
import { defaultSiteConfig } from "@/lib/site-config"

export function Footer() {
  // Use default config (can be enhanced with API fetch later)
  const config = defaultSiteConfig;
  
  const currentYear = new Date().getFullYear()
  
  // Get data from config with fallbacks
  const contact = config.contact || {};
  const footer = config.footer || {};
  const social = config.social || {};
  const general = config.general || {};
  
  const quickLinks = footer.quickLinks || [
    { name: "Home", href: "/" },
    { name: "Products", href: "/products" },
    { name: "Services", href: "/services" },
    { name: "About Us", href: "/about" },
    { name: "Contact", href: "/contact" },
    { name: "Careers", href: "/careers" },
  ];

  const productLinks = footer.productLinks || [
    { name: "Waveguides", href: "/products/waveguides" },
    { name: "Couplers", href: "/products/couplers" },
    { name: "Splitters & Combiners", href: "/products/splitters-combiners" },
    { name: "Terminations", href: "/products/terminations" },
  ];

  const certifications = footer.certifications || ["ISO 9001:2015", "ITAR"];
  const copyright = (footer.copyright || "© {year} Unique Broadband Systems, a DOL Technologies Inc. Company").replace("{year}", currentYear.toString());
  const description = footer.description || "Industry leader in customized digital transmission systems since 1990.";
  const logo = general.logo || "/images/ubs-logo.png";
  
  // Address from config
  const address = contact.address || {
    street: "230 Bayview Drive",
    unit: "Unit 16",
    city: "Barrie",
    state: "ON",
    postalCode: "L4N 4Y8",
    country: "Canada"
  };
  
  const tollFree = contact.tollFree || "1-877-669-8533";
  const salesEmail = contact.salesEmail || "sales@uniquesys.com";

  // Social links
  const socialLinks = [
    { name: "LinkedIn", href: social.linkedin, icon: Linkedin },
    { name: "Twitter", href: social.twitter, icon: Twitter },
    { name: "Facebook", href: social.facebook, icon: Facebook },
    { name: "YouTube", href: social.youtube, icon: Youtube },
    { name: "Instagram", href: social.instagram, icon: Instagram },
  ].filter(s => s.href);
  
  return (
    <footer className="bg-card border-t border-border" role="contentinfo" id="footer" aria-label="Site footer">
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Logo & Description */}
          <div className="col-span-2 md:col-span-1 space-y-4">
            <img 
              src={logo}
              alt={`${general.storeName || 'UBS'} Logo`}
              className="h-10 w-auto"
              width={100}
              height={40}
              loading="lazy"
            />
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground" role="list" aria-label="Certifications">
              {certifications.map((cert) => (
                <span key={cert} className="px-2 py-1 bg-secondary/50 rounded" role="listitem" title={cert}>{cert}</span>
              ))}
            </div>
            {/* Social Links */}
            {socialLinks.length > 0 && (
              <div className="flex items-center gap-3 pt-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary transition-colors"
                    aria-label={`Follow us on ${social.name}`}
                  >
                    <social.icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <nav aria-label="Quick links">
            <h3 className="font-semibold text-sm text-accent mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              {quickLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1 group"
                    aria-label={`Go to ${item.name}`}
                  >
                    {item.name}
                    <ArrowUpRight className="h-3 w-3 opacity-0 -translate-y-0.5 translate-x-0.5 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Products */}
          <nav aria-label="Product categories">
            <h3 className="font-semibold text-sm text-accent mb-4">Products</h3>
            <ul className="space-y-2.5">
              {productLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1 group"
                    aria-label={`Browse ${item.name}`}
                  >
                    {item.name}
                    <ArrowUpRight className="h-3 w-3 opacity-0 -translate-y-0.5 translate-x-0.5 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-sm text-accent mb-4">Contact</h3>
            <address className="not-italic">
              <ul className="space-y-3">
                <li className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 mt-0.5 text-primary shrink-0" aria-hidden="true" />
                  <span className="leading-relaxed">
                    {address.street} {address.unit}
                    <br />
                    {address.city}, {address.state} {address.postalCode}
                  </span>
                </li>
                <li>
                  <a
                    href={`tel:${tollFree.replace(/[^0-9]/g, '')}`}
                    className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={`Call us at ${tollFree}`}
                  >
                    <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
                    {tollFree}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${salesEmail}`}
                    className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={`Email us at ${salesEmail}`}
                  >
                    <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
                    {salesEmail}
                  </a>
                </li>
              </ul>
            </address>
          </div>
        </div>

        <div className="border-t border-border/50 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground text-center sm:text-left">
            {copyright}
          </p>
          <p className="text-xs text-muted-foreground">Made in Canada 🇨🇦</p>
        </div>
      </div>
    </footer>
  )
}
