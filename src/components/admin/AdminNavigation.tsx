'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  ShoppingCart,
  Package,
  Briefcase,
  Database,
  Download,
  Settings,
  FileText,
  Wrench,
  ChevronDown,
  ChevronRight,
  Mail,
  Home,
  CreditCard,
} from 'lucide-react';

interface NavItem {
  title: string;
  href: string;
  icon: any;
  description: string;
  badge?: string;
  children?: NavItem[];
}

const navigationItems: NavItem[] = [
  {
    title: 'Orders',
    href: '/admin/orders',
    icon: ShoppingCart,
    description: 'View and process customer inquiries',
  },
  {
    title: 'Content Management',
    href: '/admin/content',
    icon: Settings,
    description: 'Manage website content',
    children: [
      {
        title: 'Home Page',
        href: '/admin/home',
        icon: Home,
        description: 'Edit hero, features, and custom CSS',
      },
      {
        title: 'Products',
        href: '/admin/products',
        icon: Package,
        description: 'Manage product catalog',
      },
      {
        title: 'Services',
        href: '/admin/services',
        icon: Wrench,
        description: 'Manage RF/Microwave solutions',
      },
      {
        title: 'About Us',
        href: '/admin/about',
        icon: FileText,
        description: 'Company info and team',
      },
      {
        title: 'Contact Us',
        href: '/admin/contact',
        icon: Mail,
        description: 'Contact details and locations',
      },
      {
        title: 'Careers',
        href: '/admin/careers',
        icon: Briefcase,
        description: 'Job postings and applicants',
      },
      {
        title: 'Downloads',
        href: '/admin/downloads',
        icon: Download,
        description: 'Manage downloadable files',
      },
    ],
  },
  {
    title: 'Data & Backup',
    href: '/admin/data-backup',
    icon: Database,
    description: 'Database exports and backups',
  },
  {
    title: 'Payment Integration',
    href: '/admin/payment-integration',
    icon: CreditCard,
    description: 'Configure gateway and compliance checklist',
  },
];

export default function AdminNavigation() {
  const pathname = usePathname();
  const [expandedSections, setExpandedSections] = useState<string[]>(['Content Management']);

  const toggleSection = (title: string) => {
    setExpandedSections((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname?.startsWith(href);
  };

  return (
    <nav className="h-full" role="navigation" aria-label="Admin navigation" style={{ background: '#1a1a1a' }}>
      <div className="px-4 py-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <h2 className="mb-1 text-lg font-semibold" style={{ color: '#ffffff' }}>
          UBS Admin
        </h2>
        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.6)' }}>
          Content Management System
        </p>
      </div>

      <ScrollArea className="h-[calc(100vh-8rem)]">
        <div className="px-4 py-2 space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const hasChildren = item.children && item.children.length > 0;
            const isExpanded = expandedSections.includes(item.title);
            const active = isActive(item.href);

            return (
              <div key={item.title}>
                {hasChildren ? (
                  <div>
                    <Button
                      variant="ghost"
                      className={cn(
                        'w-full justify-start gap-3 rounded-lg transition-all duration-200 hover:bg-[#2a2a2a] px-3 py-2.5',
                        active && 'font-medium'
                      )}
                      style={{
                        background: active ? 'rgba(0, 174, 239, 0.15)' : 'transparent',
                        color: active ? '#00AEEF' : 'rgba(255,255,255,0.9)',
                      }}
                      onClick={() => toggleSection(item.title)}
                      aria-expanded={isExpanded}
                      aria-label={`${item.title}: ${item.description}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span className="flex-1 text-left">{item.title}</span>
                      {item.badge && (
                        <Badge variant="secondary" className="text-xs bg-[#00AEEF] text-white border-none">
                          {item.badge}
                        </Badge>
                      )}
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </Button>

                    {isExpanded && item.children && (
                      <div className="ml-6 mt-1 space-y-1 border-l-2 pl-3" style={{ borderColor: 'rgba(0, 174, 239, 0.3)' }}>
                        {item.children.map((child) => {
                          const ChildIcon = child.icon;
                          const childActive = isActive(child.href);

                          return (
                            <Link key={child.href} href={child.href}>
                              <Button
                                variant="ghost"
                                className={cn(
                                  'w-full justify-start gap-2 rounded-lg text-sm transition-all duration-200 hover:bg-[#2a2a2a] px-3 py-2',
                                  childActive && 'font-medium'
                                )}
                                style={{
                                  background: childActive ? 'rgba(0, 174, 239, 0.15)' : 'transparent',
                                  color: childActive ? '#00AEEF' : 'rgba(255,255,255,0.75)',
                                }}
                                aria-current={childActive ? 'page' : undefined}
                                aria-label={`${child.title}: ${child.description}`}
                              >
                                <ChildIcon className="h-3 w-3" aria-hidden="true" />
                                <span>{child.title}</span>
                                {child.badge && (
                                  <Badge variant="secondary" className="text-xs ml-auto bg-[#00AEEF] text-white border-none">
                                    {child.badge}
                                  </Badge>
                                )}
                              </Button>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant="ghost"
                      className={cn(
                        'w-full justify-start gap-3 rounded-lg transition-all duration-200 hover:bg-[#2a2a2a] px-3 py-2.5',
                        active && 'font-medium'
                      )}
                      style={{
                        background: active ? 'rgba(0, 174, 239, 0.15)' : 'transparent',
                        color: active ? '#00AEEF' : 'rgba(255,255,255,0.9)',
                      }}
                      aria-current={active ? 'page' : undefined}
                      aria-label={`${item.title}: ${item.description}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.title}</span>
                      {item.badge && (
                        <Badge variant="secondary" className="text-xs ml-auto bg-[#00AEEF] text-white border-none">
                          {item.badge}
                        </Badge>
                      )}
                    </Button>
                  </Link>
                )}

                {/* Tooltip description */}
                <p className="sr-only">{item.description}</p>
              </div>
            );
          })}
        </div>

        {/* Email & Settings Section */}
        <div className="mt-4 px-4 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="space-y-1">
            <Link href="/admin/email-settings">
              <Button variant="ghost" className="w-full justify-start gap-2 rounded-lg text-sm hover:bg-[#2a2a2a] px-3 py-2" style={{ color: 'rgba(255,255,255,0.75)' }}>
                <Mail className="h-3 w-3" aria-hidden="true" />
                Email Settings
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" className="w-full justify-start gap-2 rounded-lg text-sm hover:bg-[#2a2a2a] px-3 py-2" style={{ color: 'rgba(255,255,255,0.75)' }}>
                <Home className="h-3 w-3" aria-hidden="true" />
                Back to Website
              </Button>
            </Link>
          </div>
        </div>
      </ScrollArea>
    </nav>
  );
}
