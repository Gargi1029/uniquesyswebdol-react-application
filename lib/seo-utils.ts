// SEO utilities for generating structured data and meta tags

import type { Product } from '@/src/types/product.types';

// Generate Organization JSON-LD
export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Unique Broadband Systems',
    alternateName: 'UBS',
    url: 'https://uniquesys.com',
    logo: 'https://uniquesys.com/images/ubs-logo.png',
    description: 'Canadian leader in RF/Microwave solutions since 1990. Custom waveguides, couplers, amplifiers for broadcast, military, SATCOM applications.',
    foundingDate: '1990',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '230 Bayview Drive Unit 16',
      addressLocality: 'Barrie',
      addressRegion: 'ON',
      postalCode: 'L4N 4Y8',
      addressCountry: 'CA',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+1-877-669-8533',
        contactType: 'sales',
        areaServed: ['CA', 'US'],
        availableLanguage: ['English', 'French'],
      },
      {
        '@type': 'ContactPoint',
        telephone: '+1-705-722-6749',
        contactType: 'customer service',
        areaServed: 'CA',
      },
    ],
    sameAs: [
      'https://www.linkedin.com/company/unique-broadband-systems',
      'https://twitter.com/uniquebroadband',
      'https://www.facebook.com/uniquebroadband',
    ],
    areaServed: {
      '@type': 'Country',
      name: ['Canada', 'United States'],
    },
    numberOfEmployees: {
      '@type': 'QuantitativeValue',
      value: '50-200',
    },
  };
}

// Generate Product JSON-LD
export function generateProductSchema(product: Product) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: product.sku,
    mpn: product.sku,
    image: product.images?.[0] ? `https://uniquesys.com${product.images[0]}` : undefined,
    brand: {
      '@type': 'Brand',
      name: 'Unique Broadband Systems',
    },
    manufacturer: {
      '@type': 'Organization',
      name: 'Unique Broadband Systems',
    },
    offers: {
      '@type': 'Offer',
      url: `https://uniquesys.com/inventory/${product.sku}`,
      priceCurrency: 'USD',
      price: product.price,
      availability: product.inStock
        ? 'https://schema.org/InStock' 
        : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: 'Unique Broadband Systems',
      },
    },
    category: product.category,
    ...(product.specifications && {
      additionalProperty: Object.entries(product.specifications).map(([key, value]) => ({
        '@type': 'PropertyValue',
        name: key,
        value: value,
      })),
    }),
  };
}

// Generate BreadcrumbList JSON-LD
export function generateBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `https://uniquesys.com${item.url}`,
    })),
  };
}

// Generate WebSite JSON-LD with SearchAction
export function generateWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Unique Broadband Systems',
    url: 'https://uniquesys.com',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://uniquesys.com/products?search={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

// Generate ItemList JSON-LD for product listings
export function generateProductListSchema(
  products: Product[],
  category?: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    ...(category && { name: category }),
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: product.name,
        url: `https://uniquesys.com/inventory/${product.sku}`,
        image: product.images?.[0] ? `https://uniquesys.com${product.images[0]}` : undefined,
        offers: {
          '@type': 'Offer',
          price: product.price,
          priceCurrency: 'USD',
        },
      },
    })),
  };
}

// Generate FAQ JSON-LD
export function generateFAQSchema(
  faqs: Array<{ question: string; answer: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

// Generate OpenGraph meta tags
export function generateOpenGraphTags(
  title: string,
  description: string,
  url: string,
  image?: string,
  type: 'website' | 'article' | 'product' = 'website'
) {
  return {
    openGraph: {
      type,
      locale: 'en_CA',
      url: `https://uniquesys.com${url}`,
      siteName: 'Unique Broadband Systems',
      title,
      description,
      images: image
        ? [
            {
              url: image.startsWith('http') ? image : `https://uniquesys.com${image}`,
              width: 1200,
              height: 630,
              alt: title,
            },
          ]
        : [
            {
              url: 'https://uniquesys.com/images/og-image.jpg',
              width: 1200,
              height: 630,
              alt: 'Unique Broadband Systems',
            },
          ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: image
        ? [image.startsWith('http') ? image : `https://uniquesys.com${image}`]
        : ['/images/og-image.jpg'],
    },
  };
}

// Generate canonical URL
export function generateCanonicalUrl(path: string) {
  return `https://uniquesys.com${path}`;
}

// Generate alternate language links
export function generateAlternateLinks(path: string) {
  return {
    canonical: generateCanonicalUrl(path),
    languages: {
      'en-CA': generateCanonicalUrl(path),
      'en-US': generateCanonicalUrl(path),
      'x-default': generateCanonicalUrl(path),
    },
  };
}
