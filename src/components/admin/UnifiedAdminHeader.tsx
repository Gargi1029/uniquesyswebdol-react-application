'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, FileText, Settings, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * UnifiedAdminHeader - Persistent navigation across Admin, Docs, and Main Site
 * Provides seamless transition between different areas of the application
 */
export default function UnifiedAdminHeader() {
  const pathname = usePathname();
  
  const isAdmin = pathname?.startsWith('/admin');
  const isDocs = pathname?.includes('/docs');
  const isMainSite = !isAdmin;
  
  return (
    <header 
      className="w-full z-50"
      style={{
        background: 'var(--admin-surface)',
        borderBottom: '1px solid var(--admin-border-light)',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)'
      }}
    >
      <div className="flex items-center justify-between h-16 px-6">
        {/* Logo/Brand */}
        <div className="flex items-center gap-4">
          <Link 
            href="/"
            className="flex items-center gap-2 font-semibold text-lg transition-colors"
            style={{ color: 'var(--admin-text-primary)' }}
          >
            <span>Unique Broadband</span>
          </Link>
          
          {isAdmin && (
            <div 
              className="px-2 py-1 rounded text-xs font-medium"
              style={{
                background: 'var(--admin-primary-light)',
                color: 'var(--admin-primary)'
              }}
            >
              Admin Panel
            </div>
          )}
        </div>
        
        {/* Navigation Links */}
        <nav className="flex items-center gap-2" role="navigation" aria-label="Main navigation">
          {/* Main Site Link */}
          {isAdmin && (
            <Link href="/">
              <Button 
                variant="ghost" 
                size="sm"
                className="gap-2"
                style={{
                  color: 'var(--admin-text-secondary)'
                }}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Site
              </Button>
            </Link>
          )}
          
          {/* Admin Dashboard Link */}
          {!isAdmin && (
            <Link href="/admin">
              <Button 
                variant="ghost" 
                size="sm"
                className="gap-2"
                style={{
                  color: 'var(--admin-text-secondary)'
                }}
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
                Admin
              </Button>
            </Link>
          )}
          
          {/* Documentation Link */}
          <Link href="/admin/docs">
            <Button 
              variant="ghost" 
              size="sm"
              className="gap-2"
              style={{
                background: isDocs ? 'var(--admin-primary-muted)' : 'transparent',
                color: isDocs ? 'var(--admin-primary)' : 'var(--admin-text-secondary)'
              }}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Documentation
            </Button>
          </Link>
          
          {/* Dashboard Home (when in admin) */}
          {isAdmin && !pathname?.endsWith('/admin') && (
            <Link href="/admin">
              <Button 
                variant="ghost" 
                size="sm"
                className="gap-2"
                style={{
                  color: 'var(--admin-text-secondary)'
                }}
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
