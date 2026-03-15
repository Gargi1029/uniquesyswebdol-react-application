'use client';

import { useState, useEffect } from 'react';
import { Product, Category } from '@/src/types/product.types';

interface DashboardData {
  products: Product[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook to fetch and manage dashboard data
 * Supports both API endpoints and manual/Excel data sources
 */
export function useDashboardData(): DashboardData {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch from API endpoints
      const [productsRes, categoriesRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories'),
      ]);

      if (!productsRes.ok || !categoriesRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const [productsData, categoriesData] = await Promise.all([
        productsRes.json(),
        categoriesRes.json(),
      ]);

      setProducts(productsData);
      setCategories(categoriesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Dashboard data fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    products,
    categories,
    isLoading,
    error,
    refetch: fetchData,
  };
}

/**
 * Hook for importing data from Excel/CSV
 */
export function useDataImport() {
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<{
    success: boolean;
    message: string;
    imported: number;
  } | null>(null);

  const importFromFile = async (file: File, type: 'products' | 'categories') => {
    setIsImporting(true);
    setImportStatus(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);

      const response = await fetch('/api/admin/import', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Import failed');
      }

      const result = await response.json();
      
      setImportStatus({
        success: true,
        message: `Successfully imported ${result.imported} ${type}`,
        imported: result.imported,
      });

      return result;
    } catch (err) {
      setImportStatus({
        success: false,
        message: err instanceof Error ? err.message : 'Import failed',
        imported: 0,
      });
      throw err;
    } finally {
      setIsImporting(false);
    }
  };

  const importFromAPI = async (endpoint: string, type: 'products' | 'categories') => {
    setIsImporting(true);
    setImportStatus(null);

    try {
      const response = await fetch(`/api/admin/sync/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint }),
      });

      if (!response.ok) {
        throw new Error('API sync failed');
      }

      const result = await response.json();
      
      setImportStatus({
        success: true,
        message: `Successfully synced ${result.synced} ${type} from API`,
        imported: result.synced,
      });

      return result;
    } catch (err) {
      setImportStatus({
        success: false,
        message: err instanceof Error ? err.message : 'API sync failed',
        imported: 0,
      });
      throw err;
    } finally {
      setIsImporting(false);
    }
  };

  return {
    isImporting,
    importStatus,
    importFromFile,
    importFromAPI,
  };
}
