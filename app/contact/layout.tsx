import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Unique Broadband Systems for RF/Microwave solutions. Located in Barrie, Ontario, Canada. Call 1-877-669-8533 or email sales@uniquesys.com for inquiries and quotes.",
  keywords: ["contact UBS", "RF manufacturer contact", "microwave components inquiry", "quote request", "Barrie Ontario"],
  openGraph: {
    title: "Contact Us | Unique Broadband Systems",
    description: "Get in touch with our team for RF/Microwave solutions. Located in Barrie, Ontario, Canada.",
    url: "https://uniquesys.com/contact",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Contact Us | Unique Broadband Systems",
    description: "Get in touch with our team for RF/Microwave solutions. Located in Barrie, Ontario, Canada.",
  },
  alternates: {
    canonical: "https://uniquesys.com/contact",
  },
}

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
