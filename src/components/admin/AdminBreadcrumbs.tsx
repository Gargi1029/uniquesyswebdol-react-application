'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BreadcrumbSegment {
  label: string;
  href: string;
}

const routeLabels: Record<string, string> = {
  admin: 'Admin',
  dashboard: 'Dashboard',
  inventory: 'Inventory',
  'data-management': 'Data Management',

  downloads: 'Downloads Manager',
  models: '3D Models',
  'sku-assets': 'SKU Assets',
  settings: 'Settings',
  docs: 'Documentation',
  guide: 'User Guide',
  architecture: 'Architecture',
  api: 'API Reference',
  accessibility: 'Accessibility',
};

export default function AdminBreadcrumbs() {
  const pathname = usePathname();

  if (!pathname || pathname === '/') return null;

  const segments = pathname.split('/').filter(Boolean);
  
  const breadcrumbs: BreadcrumbSegment[] = [
    { label: 'Home', href: '/' },
  ];

  let currentPath = '';
  segments.forEach((segment, index) => {
    currentPath += `/${segment}`;
    const label = routeLabels[segment] || segment.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
    breadcrumbs.push({
      label,
      href: currentPath,
    });
  });

  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol
        className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground"
        role="list"
      >
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          const isFirst = index === 0;

          return (
            <li key={crumb.href} className="flex items-center" role="listitem">
              {index > 0 && (
                <ChevronRight className="mx-1 h-4 w-4 text-muted-foreground/70" aria-hidden="true" />
              )}
              {isLast ? (
                <span className="font-medium text-foreground" aria-current="page">
                  {isFirst ? <Home className="h-4 w-4" /> : crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className="hover:text-foreground transition-colors flex items-center"
                  aria-label={`Navigate to ${crumb.label}`}
                >
                  {isFirst ? <Home className="h-4 w-4" /> : crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
