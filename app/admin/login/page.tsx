'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock, AlertCircle } from 'lucide-react';
import '../../globals-m3-admin.css';

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get('from') || '/admin';
  
  const [password, setPassword] = useState('');
  const [adminType, setAdminType] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const routeByType: Record<string, string> = {
    super_admin: "/admin/super",
    support_staff: "/admin/support",
    content_moderator: "/admin/moderation",
    vendor_admin: "/admin/vendor",
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!adminType) {
      setError('Please select an admin type');
      return;
    }
    setLoading(true);

    try {
      // Call secure login API endpoint
      const response = await fetch('/api/admin/login-secure', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password, adminType }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // JWT token is set as httpOnly cookie by the API
        // Redirect to intended page
        sessionStorage.setItem('adminType', adminType);
        const target = from && from !== "/admin" ? from : (routeByType[adminType] || "/admin");
        router.push(target);
        router.refresh();
      } else {
        setError(data.error || 'Invalid credentials');
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else if (typeof err === 'object' && err !== null && 'message' in err) {
        setError(String((err as any).message));
      } else {
        setError(String(err));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-scope min-h-screen flex items-center justify-center" style={{
      background: '#F8F9FA',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    }}>
      {/* Material Design 3 Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <svg className="absolute top-0 right-0 w-1/2 h-1/2 opacity-5" viewBox="0 0 200 200">
          <defs>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: 'var(--admin-primary)', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: 'var(--admin-primary)', stopOpacity: 0.3 }} />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="80" fill="url(#grad1)" />
        </svg>
        <svg className="absolute bottom-0 left-0 w-1/3 h-1/3 opacity-5" viewBox="0 0 200 200">
          <circle cx="50" cy="150" r="60" fill="url(#grad1)" />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-md px-6">
        <Card className="shadow-lg" style={{ 
          border: '1px solid var(--admin-gray-200)',
          background: 'white'
        }}>
          {/* Header */}
          <CardHeader className="text-center pb-6 pt-8">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl" style={{
              background: 'var(--admin-primary)',
            }}>
              <Lock className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold" style={{ color: 'var(--admin-gray-900)' }}>
              Admin Panel
            </CardTitle>
            <CardDescription className="text-base mt-2">
              Sign in to access the dashboard
            </CardDescription>
          </CardHeader>

          {/* Form */}
          <CardContent className="pb-8">
            <form onSubmit={handleLogin} className="space-y-5">
              {error && (
                <Alert style={{ 
                  background: 'var(--admin-error-light)', 
                  borderColor: 'var(--admin-error)',
                  color: 'var(--admin-error-dark)'
                }}>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="adminType" className="text-sm font-medium" style={{ color: 'var(--admin-gray-700)' }}>
                  Admin Type
                </Label>
                <select
                  id="adminType"
                  value={adminType}
                  onChange={(e) => setAdminType(e.target.value)}
                  disabled={loading}
                  className="h-11 w-full rounded-md border border-input bg-white px-3 text-sm"
                  required
                >
                  <option value="" disabled>Select admin type</option>
                  <option value="super_admin">Super Admin</option>
                  <option value="support_staff">Support Staff</option>
                  <option value="content_moderator">Content Moderator</option>
                  <option value="vendor_admin">Vendor Admin</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium" style={{ color: 'var(--admin-gray-700)' }}>
                  Admin Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4" style={{ color: 'var(--admin-gray-400)' }} />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    className="pl-10 h-11"
                    style={{
                      borderColor: 'var(--admin-gray-300)',
                      background: 'white'
                    }}
                    required
                  />
                </div>
                <div className="flex justify-end">
                  <a
                    href="/admin/forgot-password"
                    className="text-xs hover:underline"
                    style={{ color: 'var(--admin-primary)' }}
                  >
                    Forgot password?
                  </a>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 font-medium text-base mt-6"
                style={{
                  background: loading ? 'var(--admin-gray-300)' : 'var(--admin-primary)',
                  color: 'white',
                  borderRadius: '8px'
                }}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Signing in...</span>
                  </div>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>

            {/* Footer Info */}
            <div className="mt-6 text-center">
              <p className="text-xs" style={{ color: 'var(--admin-gray-500)' }}>
                Secured by enterprise-grade authentication
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Additional Info */}
        <div className="mt-6 text-center">
          <p className="text-sm" style={{ color: 'var(--admin-gray-600)' }}>
            Protected by Unique Broadband Systems
          </p>
        </div>
      </div>
    </div>
  );
}
