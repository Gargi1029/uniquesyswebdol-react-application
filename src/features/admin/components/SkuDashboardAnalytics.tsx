'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Package,
  Box,
  AlertTriangle,
  FolderOpen,
  TrendingUp,
  Database,
  Upload,
  BarChart3,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { Product, Category } from '@/src/types/product.types';
import { getSkuDetailRoute } from '@/src/lib/sku-asset-resolver-client';

interface SkuDashboardAnalyticsProps {
  products: Product[];
  categories: Category[];
  onNavigate?: (route: string) => void;
}

interface SkuAnalyticsData {
  totalProducts: number;
  totalCategories: number;
  models3DCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  productsWithImages: number;
  averagePrice: number;
  recentlyAdded: number;
  skuCoverage: number;
}

export default function SkuDashboardAnalytics({
  products,
  categories,
  onNavigate,
}: SkuDashboardAnalyticsProps) {
  const router = useRouter();
  const [lowStockThreshold] = useState(10);
  const [model3DStatus, setModel3DStatus] = useState<Map<string, boolean>>(new Map());
  const [isScanning, setIsScanning] = useState(true);

  // Scan SKU folders for 3D models
  useEffect(() => {
    const scanModels = async () => {
      setIsScanning(true);
      const statusMap = new Map<string, boolean>();

      // Scan all products for 3D models in their SKU folders
      await Promise.all(
        products.map(async (product) => {
          if (!product.sku) {
            statusMap.set(product.id, false);
            return;
          }

          try {
            // Check for model in SKU-specific folder
            const modelPath = `/assets/products/${product.sku}/models/product.glb`;
            const response = await fetch(modelPath, { method: 'HEAD' });
            statusMap.set(product.id, response.ok);
          } catch {
            statusMap.set(product.id, false);
          }
        })
      );

      setModel3DStatus(statusMap);
      setIsScanning(false);
    };

    if (products.length > 0) {
      scanModels();
    }
  }, [products]);

  // Calculate analytics with SKU-based logic
  const analytics = useMemo((): SkuAnalyticsData => {
    // Count products with 3D models in their SKU folder
    const models3DCount = Array.from(model3DStatus.values()).filter(Boolean).length;

    // Count low stock items
    const lowStockCount = products.filter(
      (product) =>
        product.inStock &&
        product.stockQuantity !== undefined &&
        product.stockQuantity <= lowStockThreshold
    ).length;

    // Count out of stock items
    const outOfStockCount = products.filter((product) => !product.inStock).length;

    // Count products with images
    const productsWithImages = products.filter(
      (product) => product.images && product.images.length > 0
    ).length;

    // Calculate average price
    const averagePrice =
      products.length > 0
        ? products.reduce((sum, p) => sum + p.price, 0) / products.length
        : 0;

    // Recently added (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentlyAdded = products.filter((product) => {
      if (!product.metadata?.createdAt) return false;
      return new Date(product.metadata.createdAt) >= sevenDaysAgo;
    }).length;

    // SKU coverage (products with valid SKU)
    const skuCoverage = products.filter((p) => p.sku).length;

    return {
      totalProducts: products.length,
      totalCategories: categories.length,
      models3DCount,
      lowStockCount,
      outOfStockCount,
      productsWithImages,
      averagePrice,
      recentlyAdded,
      skuCoverage,
    };
  }, [products, categories, lowStockThreshold, model3DStatus]);

  // Navigation handler
  const handleNavigation = (route: string, filter?: string) => {
    if (onNavigate) {
      onNavigate(route);
    } else {
      const fullRoute = filter ? `${route}?filter=${filter}` : route;
      router.push(fullRoute);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">SKU-Based Dashboard</h2>
          <p className="text-muted-foreground mt-1">
            Assets organized by SKU in /assets/products/[SKU]/
          </p>
        </div>
        <div className="flex gap-2">
          {isScanning && (
            <Badge variant="outline" className="gap-2">
              <div className="h-2 w-2 bg-blue-500 rounded-full animate-pulse" />
              Scanning 3D Models...
            </Badge>
          )}
          <Button size="lg" className="gap-2">
            <Upload className="h-5 w-5" />
            Import Data
          </Button>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Products Card */}
        <Card
          className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 border-l-4 border-l-blue-500"
          onClick={() => handleNavigation('/admin/products')}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              {analytics.totalProducts}
            </div>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <ArrowRight className="h-3 w-3" />
              Click to view all products
            </p>
            {analytics.skuCoverage !== analytics.totalProducts && (
              <Badge variant="outline" className="mt-2 text-orange-600 border-orange-300">
                {analytics.skuCoverage} with SKU
              </Badge>
            )}
          </CardContent>
        </Card>

        {/* 3D Models Card - SKU-based scanning */}
        <Card
          className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 border-l-4 border-l-purple-500"
          onClick={() => handleNavigation('/admin/products', '3d-models')}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">3D Models (SKU)</CardTitle>
            <Box className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">
              {analytics.models3DCount}
            </div>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <ArrowRight className="h-3 w-3" />
              Found in SKU folders
            </p>
            <div className="mt-2 text-xs text-muted-foreground">
              {Math.round((analytics.models3DCount / analytics.totalProducts) * 100)}%
              coverage • /[SKU]/models/
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Alert Card */}
        <Card
          className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 border-l-4 border-l-orange-500"
          onClick={() => handleNavigation('/admin/inventory', 'low-stock')}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-5 w-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">
              {analytics.lowStockCount}
            </div>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <ArrowRight className="h-3 w-3" />
              Items below {lowStockThreshold} units
            </p>
            {analytics.lowStockCount > 0 && (
              <Badge variant="destructive" className="mt-2">
                Requires attention
              </Badge>
            )}
          </CardContent>
        </Card>

        {/* Categories Card */}
        <Card
          className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 border-l-4 border-l-green-500"
          onClick={() => handleNavigation('/admin/categories')}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categories</CardTitle>
            <FolderOpen className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {analytics.totalCategories}
            </div>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <ArrowRight className="h-3 w-3" />
              Manage product categories
            </p>
          </CardContent>
        </Card>
      </div>

      {/* SKU-Specific Info Panel */}
      <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-purple-600" />
            SKU-Based Asset Structure
          </CardTitle>
          <CardDescription>
            Your assets are now organized in SKU-specific folders for easy management
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4 border">
              <h4 className="font-semibold text-sm mb-2">Folder Structure</h4>
              <code className="text-xs bg-gray-100 p-2 rounded block">
                /assets/products/[SKU]/<br />
                &nbsp;&nbsp;/models/product.glb<br />
                &nbsp;&nbsp;/images/thumbnail.jpg
              </code>
            </div>
            <div className="bg-white rounded-lg p-4 border">
              <h4 className="font-semibold text-sm mb-2">Example Path</h4>
              <code className="text-xs bg-gray-100 p-2 rounded block">
                /assets/products/SKU-001/<br />
                &nbsp;&nbsp;/models/product.glb<br />
                &nbsp;&nbsp;/images/thumbnail.jpg
              </code>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Each product has its own folder. Drop files directly into the SKU folder to
            update assets.
          </p>
        </CardContent>
      </Card>

      {/* Product Links Section */}
      {analytics.totalProducts > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Products (Click to view SKU details)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              {products.slice(0, 5).map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors border"
                  onClick={() =>
                    product.sku && router.push(getSkuDetailRoute(product.sku))
                  }
                >
                  <div className="flex items-center gap-3">
                    {model3DStatus.get(product.id) ? (
                      <Box className="h-5 w-5 text-purple-600" />
                    ) : (
                      <Package className="h-5 w-5 text-gray-400" />
                    )}
                    <div>
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        SKU: {product.sku || 'Not assigned'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {product.sku && (
                      <Badge variant="outline" className="text-xs">
                        /assets/products/{product.sku}/
                      </Badge>
                    )}
                    <ArrowRight className="h-4 w-4 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
