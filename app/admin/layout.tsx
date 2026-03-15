'use client';

import type { ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useMemo } from "react"
import AdminNavigation from "@/src/components/admin/AdminNavigation"
import AdminBreadcrumbs from "@/src/components/admin/AdminBreadcrumbs"
import UnifiedAdminHeader from "@/src/components/admin/UnifiedAdminHeader"
import "../globals-m3-admin.css"

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';
  const authDisabled = process.env.NEXT_PUBLIC_ADMIN_AUTH_DISABLED === 'true';

  const authCheck = useMemo(() => {
    if (isLoginPage || authDisabled) {
      return { status: true, clearSession: false };
    }

    if (typeof document === "undefined") {
      return { status: null, clearSession: false };
    }

    const cookies = document.cookie.split(';');
    const adminSession = cookies.find(c => c.trim().startsWith('admin-session='));

    if (!adminSession) {
      return { status: false, clearSession: false };
    }

    try {
      const sessionValue = adminSession.split('=')[1];
      const sessionData = JSON.parse(atob(sessionValue));
      const expiresAt = new Date(sessionData.expiresAt);

      if (expiresAt <= new Date()) {
        return { status: false, clearSession: true };
      }

      return { status: true, clearSession: false };
    } catch {
      return { status: false, clearSession: false };
    }
  }, [authDisabled, isLoginPage]);

  useEffect(() => {
    if (authCheck.clearSession && typeof document !== "undefined") {
      document.cookie = 'admin-session=; path=/; max-age=0';
    }

    if (!isLoginPage && authCheck.status === false) {
      router.push('/admin/login?from=' + pathname);
    }
  }, [authCheck, isLoginPage, pathname, router]);

  // Show nothing while checking auth
  if (!isLoginPage && authCheck.status === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Show nothing if not authenticated (will redirect)
  if (!isLoginPage && !authCheck.status) {
    return null;
  }

  // If it's login page, show minimal layout
  if (isLoginPage) {
    return children;
  }
  return (
    <>
      {/* Inter Font - Professional Dashboard Typography */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
      />
      {/* Material Symbols Icons */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
      />
      <div className="admin-scope h-screen flex flex-col overflow-hidden !bg-[#F8F9FA]" style={{ 
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        background: '#F8F9FA !important',
        color: 'var(--admin-text-primary)',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale'
      }}>
        {/* Fixed Header - Always visible */}
        <div className="flex-shrink-0">
          <UnifiedAdminHeader />
        </div>
        
        <div className="flex flex-1 overflow-hidden">
          {/* Fixed Sidebar Navigation - Always visible */}
          <aside 
            className="w-64 hidden lg:block flex-shrink-0 overflow-y-auto" 
            role="complementary" 
            aria-label="Admin sidebar"
            style={{ 
              background: '#1a1a1a',
              borderRight: '1px solid rgba(255,255,255,0.1)'
            }}
          >
            <AdminNavigation />
          </aside>

          {/* Scrollable Main Content */}
          <div className="flex-1 overflow-y-auto" style={{ background: '#F8F9FA' }}>
            <main className="p-8" role="main" style={{ background: '#F8F9FA' }}>
              <AdminBreadcrumbs />
              <div className="mt-6">
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>
    </>
  )
}
