'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Home, 
  Package, 
  Wrench, 
  Users, 
  Mail, 
  Briefcase, 
  Download,
  FileText,
  ShieldCheck,
  Building,
  Award,
  History,
  Settings,
  BarChart3,
  Database,
  FolderTree,
  BookOpen,
  ExternalLink
} from 'lucide-react';

interface SiteSection {
  title: string;
  icon: any;
  description: string;
  badge?: string;
  pages: {
    name: string;
    path: string;
    description: string;
    badge?: string;
  }[];
}

const siteSections: SiteSection[] = [
  {
    title: 'Main Navigation',
    icon: Home,
    description: 'Primary customer-facing pages',
    pages: [
      { name: 'Home', path: '/', description: 'Main landing page with hero and featured products' },
      { name: 'Products', path: '/products', description: 'Browse our complete product catalog' },
      { name: 'Services', path: '/services', description: 'Engineering and custom solutions' },
      { name: 'About Us', path: '/about', description: 'Company history, team, and certifications' },
      { name: 'Contact', path: '/contact', description: 'Get in touch with our team' },
      { name: 'Careers', path: '/careers', description: 'Join our team - current opportunities' },
      { name: 'Downloads', path: '/downloads', description: 'Datasheets, catalogs, and technical documents' },
    ],
  },
  {
    title: 'Product Categories',
    icon: Package,
    description: 'Organized by RF/Microwave component type',
    pages: [
      { name: 'Waveguides', path: '/products/waveguides', description: 'Rectangular and circular waveguides' },
      { name: 'Couplers', path: '/products/couplers', description: 'Directional and hybrid couplers' },
      { name: 'Filters', path: '/products/filters', description: 'Band-pass, low-pass, high-pass filters' },
      { name: 'Amplifiers', path: '/products/amplifiers', description: 'Power and low-noise amplifiers' },
      { name: 'Antennas', path: '/products/antennas', description: 'Horn, patch, and array antennas' },
      { name: 'Transitions', path: '/products/transitions', description: 'Waveguide to coax transitions' },
      { name: 'Terminations', path: '/products/terminations', description: 'RF loads and terminators' },
      { name: 'Circulators', path: '/products/circulators', description: 'Isolators and circulators' },
    ],
  },
  {
    title: 'Company Information',
    icon: Building,
    description: 'Learn more about UBS',
    pages: [
      { name: 'About Us', path: '/about', description: 'Company overview and history' },
      { name: 'Certifications', path: '/about#certifications', description: 'ISO 9001:2015, ITAR compliance' },
      { name: 'Quality Assurance', path: '/about#quality', description: 'Our commitment to excellence' },
      { name: 'Facilities', path: '/about#facilities', description: 'Manufacturing and testing capabilities' },
      { name: 'Timeline', path: '/about#timeline', description: 'Company milestones since 1990' },
    ],
  },
  {
    title: 'Admin Dashboard',
    icon: Settings,
    description: 'Content management and analytics',
    badge: 'Requires Login',
    pages: [
      { name: 'Dashboard', path: '/admin/dashboard', description: 'Analytics and metrics overview' },
      { name: 'Inventory Management', path: '/admin/inventory', description: 'Product inventory with list/thumbnail views' },
      { name: 'Data Management', path: '/admin/data-management', description: 'Product and category CRUD operations' },
      { name: 'Data Management V2', path: '/admin/data-management-v2', description: 'Enhanced data editor' },
      { name: 'Downloads Manager', path: '/admin/downloads', description: 'Manage downloadable resources' },
      { name: 'Models Manager', path: '/admin/models', description: '3D model library management' },
      { name: 'SKU Assets', path: '/admin/sku-assets', description: 'SKU-based asset organization' },
      { name: 'Settings', path: '/admin/settings', description: 'Site configuration and preferences' },
    ],
  },
  {
    title: 'Resources & Documentation',
    icon: BookOpen,
    description: 'Technical documentation and guides',
    pages: [
      { name: 'API Documentation', path: '/api', description: 'REST API endpoints for products and categories' },
      { name: 'Admin Guide', path: '/docs/admin-guide', description: 'Complete admin panel user guide' },
      { name: 'Architecture', path: '/docs/architecture', description: 'System architecture documentation' },
      { name: 'Accessibility', path: '/docs/accessibility', description: 'WCAG 2.2 Level AA compliance guide' },
      { name: 'Migration Guide', path: '/docs/migration', description: 'SKU structure migration instructions' },
    ],
  },
];

export default function SiteMap() {
  return (
    <div className="space-y-8" role="navigation" aria-label="Site map">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">Site Map</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Complete navigation guide to all pages and resources on the UBS website.
          Click any link to navigate directly to that page.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {siteSections.map((section) => {
          const Icon = section.icon;
          return (
            <Card key={section.title} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                    </div>
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {section.title}
                        {section.badge && (
                          <span className="text-xs font-normal bg-orange-100 text-orange-800 px-2 py-0.5 rounded">
                            {section.badge}
                          </span>
                        )}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {section.description}
                      </CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <nav aria-label={section.title}>
                  <ul className="space-y-3" role="list">
                    {section.pages.map((page) => (
                      <li key={page.path} role="listitem">
                        <Link
                          href={page.path}
                          className="group block p-3 rounded-lg hover:bg-muted/50 transition-colors"
                          aria-label={`Navigate to ${page.name}: ${page.description}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm group-hover:text-primary transition-colors">
                                  {page.name}
                                </span>
                                {page.badge && (
                                  <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded flex-shrink-0">
                                    {page.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                {page.description}
                              </p>
                            </div>
                            <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-1" aria-hidden="true" />
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Access Footer */}
      <Card className="bg-primary/5">
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <Phone className="h-8 w-8 mx-auto mb-2 text-primary" aria-hidden="true" />
              <h3 className="font-semibold mb-1">Call Us</h3>
              <a href="tel:18776698533" className="text-sm text-primary hover:underline">
                1-877-669-8533
              </a>
            </div>
            <div>
              <Mail className="h-8 w-8 mx-auto mb-2 text-primary" aria-hidden="true" />
              <h3 className="font-semibold mb-1">Email Us</h3>
              <a href="mailto:sales@uniquesys.com" className="text-sm text-primary hover:underline">
                sales@uniquesys.com
              </a>
            </div>
            <div>
              <FileText className="h-8 w-8 mx-auto mb-2 text-primary" aria-hidden="true" />
              <h3 className="font-semibold mb-1">Documentation</h3>
              <Link href="/downloads" className="text-sm text-primary hover:underline">
                View All Resources
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Import Phone for the quick access section
import { Phone } from 'lucide-react';
