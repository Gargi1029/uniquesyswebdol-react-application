'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import InventoryManagement from '@/src/features/admin/components/InventoryManagement';
import DashboardAnalytics from '@/src/features/admin/components/DashboardAnalytics';
import { useDashboardData } from '@/src/features/admin/hooks/useDashboardData';
import { Loader2 } from 'lucide-react';

/**
 * Accessible Admin Dashboard with View Switching
 * WCAG 2.2 Level AA Compliant
 */
export default function AccessibleAdminDashboard() {
  const { products, isLoading, error } = useDashboardData();
  const [activeTab, setActiveTab] = useState('analytics');

  if (isLoading) {
    return (
      <div 
        className="flex items-center justify-center min-h-[400px]" 
        role="status" 
        aria-live="polite"
      >
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" aria-hidden="true" />
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    const errorMessage = typeof error === 'string' ? error : (error as Error).message || 'An error occurred';
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <div role="alert" className="text-center space-y-2">
            <p className="text-destructive font-semibold">Error loading dashboard</p>
            <p className="text-sm text-muted-foreground">{errorMessage}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6" role="main" aria-label="Admin dashboard">
      {/* Material Design 3 Header Card */}
      <Card 
        className="overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, var(--admin-primary) 0%, var(--admin-primary-hover) 100%)',
          border: 'none',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
        }}
      >
        <CardHeader>
          <CardTitle className="text-3xl font-medium text-white">Admin Dashboard</CardTitle>
          <CardDescription className="text-white/90">
            Manage inventory, view analytics, and monitor product status
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Material Design 3 Tabs */}
      <Tabs 
        value={activeTab} 
        onValueChange={setActiveTab} 
        className="w-full"
        aria-label="Dashboard sections"
      >
        <TabsList 
          className="grid w-full grid-cols-3 h-12 p-1 bg-[var(--admin-surface)] rounded-lg"
          style={{
            border: '1px solid var(--admin-gray-200)',
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
          }}
        >
          <TabsTrigger 
            value="analytics"
            aria-controls="analytics-panel"
            aria-selected={activeTab === 'analytics'}
            className="rounded-md data-[state=active]:bg-[var(--admin-primary)] data-[state=active]:text-white data-[state=active]:shadow-md transition-all duration-200"
          >
            Analytics
          </TabsTrigger>
          <TabsTrigger 
            value="inventory"
            aria-controls="inventory-panel"
            aria-selected={activeTab === 'inventory'}
            className="rounded-md data-[state=active]:bg-[var(--admin-primary)] data-[state=active]:text-white data-[state=active]:shadow-md transition-all duration-200"
          >
            Full Inventory
          </TabsTrigger>
          <TabsTrigger 
            value="low-stock"
            aria-controls="low-stock-panel"
            aria-selected={activeTab === 'low-stock'}
            className="rounded-md data-[state=active]:bg-[var(--admin-primary)] data-[state=active]:text-white data-[state=active]:shadow-md transition-all duration-200"
          >
            Low Stock Alerts
          </TabsTrigger>
        </TabsList>

        <TabsContent 
          value="analytics" 
          id="analytics-panel"
          role="tabpanel"
          aria-labelledby="analytics-tab"
          className="mt-6"
        >
          <DashboardAnalytics products={products} categories={[]} />
        </TabsContent>

        <TabsContent 
          value="inventory" 
          id="inventory-panel"
          role="tabpanel"
          aria-labelledby="inventory-tab"
          className="mt-6"
        >
          <InventoryManagement products={products} filter="all" />
        </TabsContent>

        <TabsContent 
          value="low-stock" 
          id="low-stock-panel"
          role="tabpanel"
          aria-labelledby="low-stock-tab"
          className="mt-6"
        >
          <InventoryManagement products={products} filter="low-stock" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
