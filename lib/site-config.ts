// Comprehensive Site Configuration with Default Settings
// This file defines all editable site content and their default values

export interface SiteConfig {
  // General Store Information
  general: {
    storeName: string
    storeTagline: string
    description: string
    logo: string
    favicon: string
    timezone: string
    currency: string
    language: string
    cageCode: string
  }
  
  // Contact Information
  contact: {
    phone: string
    tollFree: string
    fax: string
    email: string
    salesEmail: string
    supportEmail: string
    address: {
      street: string
      unit: string
      city: string
      state: string
      postalCode: string
      country: string
    }
    businessHours: {
      weekdays: string
      saturday: string
      sunday: string
    }
  }
  
  // Social Media Links
  social: {
    linkedin: string
    twitter: string
    facebook: string
    youtube: string
    instagram: string
  }
  
  // SEO Configuration
  seo: {
    metaTitle: string
    metaDescription: string
    keywords: string[]
    ogImage: string
    twitterHandle: string
    googleAnalyticsId: string
    googleTagManagerId: string
  }
  
  // Homepage Content
  homepage: {
    hero: {
      badge: string
      title: string
      highlightedText: string
      description: string
      ctaPrimary: { text: string; link: string }
      ctaSecondary: { text: string; link: string }
      backgroundImage: string
      tags: string[]
    }
    aboutSection: {
      title: string
      description: string
      highlights: { icon: string; label: string; value: string }[]
    }
    clientLogos: { name: string; logo: string; url: string }[]
    industries: {
      title: string
      description: string
      items: { icon: string; name: string; description: string }[]
    }
  }
  
  // About Page Content
  about: {
    title: string
    subtitle: string
    description: string[]
    image: string
    highlights: { icon: string; title: string; description: string }[]
    certifications: string[]
    focusAreas: string[]
    standards: string[]
  }
  
  // Footer Content
  footer: {
    description: string
    quickLinks: { name: string; href: string }[]
    productLinks: { name: string; href: string }[]
    copyright: string
    certifications: string[]
  }
  
  // Notifications Settings
  notifications: {
    emailNotifications: boolean
    orderAlerts: boolean
    lowStockAlerts: boolean
    lowStockThreshold: number
    marketingEmails: boolean
    newsletterEnabled: boolean
  }
  
  // Appearance Settings
  appearance: {
    darkMode: boolean
    compactView: boolean
    primaryColor: string
    secondaryColor: string
    accentColor: string
  }
  
  // E-commerce Settings
  ecommerce: {
    pricingEnabled: boolean
    cartEnabled: boolean
    checkoutEnabled: boolean
    guestCheckout: boolean
    taxRate: number
    shippingEnabled: boolean
    freeShippingThreshold: number
    currency: string
    currencySymbol: string
  }
  
  // Security Settings
  security: {
    twoFactorAuth: boolean
    sessionTimeout: number
    passwordMinLength: number
    requireSpecialChars: boolean
    maxLoginAttempts: number
  }
  
  // Integrations
  integrations: {
    googleAnalytics: { enabled: boolean; trackingId: string }
    stripe: { enabled: boolean; publicKey: string }
    mailchimp: { enabled: boolean; apiKey: string; listId: string }
    aws: { enabled: boolean; bucket: string; region: string }
  }
}

// Default Configuration Values
export const defaultSiteConfig: SiteConfig = {
  general: {
    storeName: 'Unique Broadband Systems',
    storeTagline: 'Advanced Broadband Solutions',
    description: 'Canadian leader in RF/Microwave solutions since 1990. Custom waveguides, couplers, amplifiers, and transmission systems.',
    logo: '/images/ubs-logo.png',
    favicon: '/favicon.ico',
    timezone: 'America/Toronto',
    currency: 'USD',
    language: 'en',
    cageCode: 'L0LD9',
  },
  
  contact: {
    phone: '705-726-7577',
    tollFree: '1-877-669-8533',
    fax: '705-726-7578',
    email: 'info@uniquesys.com',
    salesEmail: 'sales@uniquesys.com',
    supportEmail: 'support@uniquesys.com',
    address: {
      street: '230 Bayview Drive',
      unit: 'Unit 16',
      city: 'Barrie',
      state: 'ON',
      postalCode: 'L4N 4Y8',
      country: 'Canada',
    },
    businessHours: {
      weekdays: '8:00 AM - 5:00 PM EST',
      saturday: 'Closed',
      sunday: 'Closed',
    },
  },
  
  social: {
    linkedin: 'https://www.linkedin.com/company/unique-broadband-systems',
    twitter: '',
    facebook: '',
    youtube: '',
    instagram: '',
  },
  
  seo: {
    metaTitle: 'UBS - Unique Broadband Systems | RF & Microwave Solutions',
    metaDescription: 'Canadian leader in RF/Microwave solutions since 1990. Custom waveguides, couplers, amplifiers for broadcast, military, SATCOM applications.',
    keywords: ['RF components', 'microwave components', 'waveguides', 'couplers', 'amplifiers', 'SATCOM', 'military RF', 'Canadian RF manufacturer'],
    ogImage: '/images/og-image.jpg',
    twitterHandle: '@uniquebroadband',
    googleAnalyticsId: '',
    googleTagManagerId: '',
  },
  
  homepage: {
    hero: {
      badge: 'Canadian Made Since 1990',
      title: 'Advanced Broadband Solutions by',
      highlightedText: 'UBS',
      description: 'Providing companies and governments around the globe with unique, state of the art RF/Microwave solutions for broadcast, military, SATCOM, and medical applications.',
      ctaPrimary: { text: 'View Products', link: '/products' },
      ctaSecondary: { text: 'Download Catalog', link: '/downloads' },
      backgroundImage: '/industrial-rf-equipment-manufacturing-facility.jpg',
      tags: ['Amplifiers', 'Modulators', 'Transmitters', 'GPS', 'Waveguides'],
    },
    aboutSection: {
      title: 'Industry Leader Since 1990',
      description: 'We specialize in design and manufacturing of complete digital transmission systems as well as individual components for digital audio and video broadcasting.',
      highlights: [
        { icon: 'public', label: 'Countries Served', value: '50+' },
        { icon: 'verified', label: 'Years Experience', value: '35+' },
        { icon: 'inventory_2', label: 'Products', value: '1000+' },
        { icon: 'groups', label: 'Engineers', value: '50+' },
      ],
    },
    clientLogos: [
      { name: 'Rogers', logo: '/logos/rogers.svg', url: '' },
      { name: 'Bell', logo: '/logos/bell.svg', url: '' },
      { name: 'Sony', logo: '/logos/sony.svg', url: '' },
      { name: 'Panasonic', logo: '/logos/panasonic.svg', url: '' },
      { name: 'GE Healthcare', logo: '/logos/ge-healthcare.svg', url: '' },
      { name: 'Harris', logo: '/logos/harris.svg', url: '' },
      { name: 'Alcatel', logo: '/logos/alcatel.svg', url: '' },
    ],
    industries: {
      title: 'Industries We Serve',
      description: 'Trusted by leading organizations across multiple sectors',
      items: [
        { icon: 'cell_tower', name: 'Broadcast', description: 'TV and radio transmission systems' },
        { icon: 'military_tech', name: 'Military', description: 'TACAN, IFF, and radar systems' },
        { icon: 'satellite_alt', name: 'SATCOM', description: 'Satellite communication solutions' },
        { icon: 'medical_services', name: 'Medical', description: 'Healthcare imaging equipment' },
        { icon: 'science', name: 'Scientific', description: 'Research and instrumentation' },
        { icon: 'radar', name: 'Radar', description: 'Detection and ranging systems' },
      ],
    },
  },
  
  about: {
    title: 'About Unique Broadband Systems',
    subtitle: 'A DOL Technologies Inc. Company',
    description: [
      'Unique Broadband Systems a DOL Technologies Inc. Company (or UBS) is a Canadian multinational, privately owned and operated company that specializes in design and manufacturing of complete digital transmission systems as well as individual components for digital audio and video broadcasting.',
      'With its head office and the main manufacturing facilities located in Canada, UBS has been in business since 1990 and was trading on the Toronto Stock Exchange until 2003 when management bought the manufacturing and technology development assets.',
    ],
    image: '/ubs-headquarters-facility.jpg',
    highlights: [
      { icon: 'public', title: 'Global Reach', description: 'Serving customers in over 50 countries worldwide' },
      { icon: 'verified', title: 'ISO Certified', description: 'ISO 9001:2015 Quality Management System' },
      { icon: 'military_tech', title: 'ITAR Registered', description: 'Compliant with US defense trade regulations' },
      { icon: 'flag', title: 'Canadian Made', description: 'Proudly designed and manufactured in Canada' },
    ],
    certifications: ['ISO 9001:2015', 'ITAR Registered', 'CAGE Code: L0LD9'],
    focusAreas: [
      'GaN / GaAs / LDMOS-based high power indoor and outdoor amplifier systems',
      'Solid state amplifier modules',
      'Satellite/ Terrestrial SFN & MFN Solution',
      'Adaptive pre correction for power amplifier linearization',
      'Digital Modulation solution for all key international standards',
      'Passives components including waveguide, Couplers, filters',
      'Military RF and Calibration equipments (TACAN (IFF) and UHF Amplifier)',
      'Mobile digital television and radio broadcasting equipments',
    ],
    standards: [
      'ISO9001 Quality Assurance Program',
      'Safety standard: IEC60950',
      'EMI/EMC standard: MIL-STD-461E',
      'Operating Shock & Vibration: Mil-Std-810F',
      'European Standard ETSI EN 300 753',
      'Acceptability Standard IPC-A-610',
      'Phase Noise specification: IESS 308/309',
    ],
  },
  
  footer: {
    description: 'Industry leader in customized digital transmission systems since 1990.',
    quickLinks: [
      { name: 'Home', href: '/' },
      { name: 'Products', href: '/products' },
      { name: 'Services', href: '/services' },
      { name: 'About Us', href: '/about' },
      { name: 'Contact', href: '/contact' },
      { name: 'Careers', href: '/careers' },
    ],
    productLinks: [
      { name: 'Waveguides', href: '/products/waveguides' },
      { name: 'Couplers', href: '/products/couplers' },
      { name: 'Splitters & Combiners', href: '/products/splitters-combiners' },
      { name: 'Terminations', href: '/products/terminations' },
    ],
    copyright: '© {year} Unique Broadband Systems, a DOL Technologies Inc. Company',
    certifications: ['ISO 9001:2015', 'ITAR'],
  },
  
  notifications: {
    emailNotifications: true,
    orderAlerts: true,
    lowStockAlerts: true,
    lowStockThreshold: 20,
    marketingEmails: false,
    newsletterEnabled: true,
  },
  
  appearance: {
    darkMode: true,
    compactView: false,
    primaryColor: '#FFC107',
    secondaryColor: '#00BCD4',
    accentColor: '#00BCD4',
  },
  
  ecommerce: {
    pricingEnabled: false,
    cartEnabled: true,
    checkoutEnabled: false,
    guestCheckout: true,
    taxRate: 13,
    shippingEnabled: false,
    freeShippingThreshold: 500,
    currency: 'USD',
    currencySymbol: '$',
  },
  
  security: {
    twoFactorAuth: false,
    sessionTimeout: 60,
    passwordMinLength: 8,
    requireSpecialChars: true,
    maxLoginAttempts: 5,
  },
  
  integrations: {
    googleAnalytics: { enabled: false, trackingId: '' },
    stripe: { enabled: false, publicKey: '' },
    mailchimp: { enabled: false, apiKey: '', listId: '' },
    aws: { enabled: false, bucket: '', region: 'us-east-1' },
  },
}

// Helper function to get nested value from config
export function getConfigValue<T>(config: SiteConfig, path: string): T | undefined {
  const keys = path.split('.')
  let value: any = config
  for (const key of keys) {
    if (value === undefined || value === null) return undefined
    value = value[key]
  }
  return value as T
}

// Helper function to set nested value in config
export function setConfigValue(config: SiteConfig, path: string, value: any): SiteConfig {
  const keys = path.split('.')
  const newConfig = JSON.parse(JSON.stringify(config)) // Deep clone
  let current: any = newConfig
  
  for (let i = 0; i < keys.length - 1; i++) {
    if (current[keys[i]] === undefined) {
      current[keys[i]] = {}
    }
    current = current[keys[i]]
  }
  
  current[keys[keys.length - 1]] = value
  return newConfig
}

// Merge user config with defaults (fills in missing values)
export function mergeWithDefaults(userConfig: Partial<SiteConfig>): SiteConfig {
  return deepMerge(defaultSiteConfig, userConfig)
}

function deepMerge<T>(target: T, source: Partial<T>): T {
  const output = { ...target }
  
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      const sourceKey = key as keyof typeof source
      if (isObject(source[sourceKey])) {
        if (!(key in target)) {
          Object.assign(output, { [key]: source[sourceKey] })
        } else {
          (output as any)[key] = deepMerge((target as any)[key], source[sourceKey] as any)
        }
      } else {
        Object.assign(output, { [key]: source[sourceKey] })
      }
    })
  }
  
  return output
}

function isObject(item: any): item is Record<string, any> {
  return item && typeof item === 'object' && !Array.isArray(item)
}
