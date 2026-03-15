'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

/**
 * Error boundary for admin panel
 * Provides graceful error handling with recovery options
 */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error for monitoring
    console.error('Admin panel error:', {
      message: error.message,
      stack: error.stack,
      digest: error.digest,
      timestamp: new Date().toISOString(),
    });
    
    // TODO: Send to error tracking service (Sentry, LogRocket, etc.)
    // if (typeof window !== 'undefined' && window.errorTracker) {
    //   window.errorTracker.captureException(error);
    // }
  }, [error]);

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4" 
      style={{ background: '#1a1a1a' }}
    >
      <Card className="max-w-2xl w-full border-red-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-red-600">
            <AlertCircle className="h-6 w-6" />
            Something Went Wrong
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-muted-foreground mb-2">
              The admin panel encountered an unexpected error. This has been logged for investigation.
            </p>
            
            {process.env.NODE_ENV === 'development' && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium text-muted-foreground hover:text-foreground">
                  Error Details (Development Only)
                </summary>
                <pre className="mt-2 p-4 bg-secondary rounded text-xs overflow-auto max-h-64">
                  {error.message}
                  {error.stack && `\n\n${error.stack}`}
                  {error.digest && `\n\nDigest: ${error.digest}`}
                </pre>
              </details>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={reset} className="flex-1" style={{ background: '#00AEEF' }}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
            <Button asChild variant="outline" className="flex-1">
              <Link href="/admin/orders">
                <Home className="mr-2 h-4 w-4" />
                Go to Orders
              </Link>
            </Button>
          </div>

          <div className="text-sm text-muted-foreground bg-secondary p-4 rounded">
            <p className="font-medium mb-2">Common Solutions:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Refresh the page (Ctrl+R / Cmd+R)</li>
              <li>Clear browser cache and cookies</li>
              <li>Check your internet connection</li>
              <li>Try logging out and back in</li>
              <li>Contact support if the problem persists</li>
            </ul>
          </div>

          {error.digest && (
            <div className="text-xs text-muted-foreground text-center">
              Error ID: {error.digest}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
