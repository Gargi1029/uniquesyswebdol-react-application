'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import InventoryManagement from '@/src/features/admin/components/InventoryManagement';
import { useDashboardData } from '@/src/features/admin/hooks/useDashboardData';
import { Skeleton } from '@/components/ui/skeleton';

function InventoryContent() {
  const searchParams = useSearchParams();
  const filter = (searchParams.get('filter') as any) || 'all';
  const { products, isLoading, refetch } = useDashboardData();

  if (isLoading) {
    return <InventorySkeleton />;
  }

  return <InventoryManagement products={products} filter={filter} onRefresh={refetch} />;
}

export default function InventoryPage() {
  return (
    <div className="container mx-auto py-8">
      <Suspense fallback={<InventorySkeleton />}>
        <InventoryContent />
      </Suspense>
    </div>
  );
}

function InventorySkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}
