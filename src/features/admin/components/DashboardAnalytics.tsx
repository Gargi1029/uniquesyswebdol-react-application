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
  ShoppingCart,
  Database,
  Upload,
  BarChart3,
  ArrowRight,
} from 'lucide-react';
import { Product, Category } from '@/src/types/product.types';

interface DashboardAnalyticsProps {
  products: Product[];
  categories: Category[];
  onNavigate?: (route: string) => void;
}

interface AnalyticsData {
  totalProducts: number;
  totalCategories: number;
  models3DCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  productsWithImages: number;
  averagePrice: number;
  recentlyAdded: number;
}

export default function DashboardAnalytics({
  products,
  categories,
  onNavigate,
}: DashboardAnalyticsProps) {
  const router = useRouter();
  const [lowStockThreshold] = useState(10); // Configurable threshold

  // Calculate analytics in real-time
  const analytics = useMemo((): AnalyticsData => {
    // Count products with 3D models (.glb files)
    const models3DCount = products.filter(
      (product) => 
        product.modelPath && 
        (product.modelPath.endsWith('.glb') || product.modelPath.endsWith('.gltf'))
    ).length;

    // Count low stock items (where stockQuantity <= threshold)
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
    const averagePrice = products.length > 0
      ? products.reduce((sum, p) => sum + p.price, 0) / products.length
      : 0;

    // Recently added (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentlyAdded = products.filter((product) => {
      if (!product.metadata?.createdAt) return false;
      return new Date(product.metadata.createdAt) >= sevenDaysAgo;
    }).length;

    return {
      totalProducts: products.length,
      totalCategories: categories.length,
      models3DCount,
      lowStockCount,
      outOfStockCount,
      productsWithImages,
      averagePrice,
      recentlyAdded,
    };
  }, [products, categories, lowStockThreshold]);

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
          <h2 className="text-3xl font-bold tracking-tight">Dashboard Analytics</h2>
          <p className="text-muted-foreground mt-1">
            Real-time inventory and product insights
          </p>
        </div>
        <Button size="lg" className="gap-2">
          <Upload className="h-5 w-5" />
          Import Data
        </Button>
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
            {analytics.recentlyAdded > 0 && (
              <Badge variant="secondary" className="mt-2">
                +{analytics.recentlyAdded} this week
              </Badge>
            )}
          </CardContent>
        </Card>

        {/* 3D Models Card */}
        <Card
          className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 border-l-4 border-l-purple-500"
          onClick={() => handleNavigation('/admin/products', '3d-models')}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">3D Models</CardTitle>
            <Box className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">
              {analytics.models3DCount}
            </div>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <ArrowRight className="h-3 w-3" />
              View products with .glb files
            </p>
            <div className="mt-2 text-xs text-muted-foreground">
              {Math.round((analytics.models3DCount / analytics.totalProducts) * 100)}% coverage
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

      {/* Secondary Metrics */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Out of Stock */}
        <Card
          className="cursor-pointer hover:shadow-md transition-all"
          onClick={() => handleNavigation('/admin/inventory', 'out-of-stock')}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <Database className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {analytics.outOfStockCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Unavailable products
            </p>
          </CardContent>
        </Card>

        {/* Products with Images */}
        <Card className="hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Image Coverage</CardTitle>
            <BarChart3 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round((analytics.productsWithImages / analytics.totalProducts) * 100)}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {analytics.productsWithImages} of {analytics.totalProducts} products
            </p>
          </CardContent>
        </Card>

        {/* Average Price */}
        <Card className="hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Price</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${analytics.averagePrice.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Across all products
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common administrative tasks and data management
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Button
            variant="outline"
            className="h-24 flex-col gap-2"
            onClick={() => handleNavigation('/admin/products/new')}
          >
            <Package className="h-6 w-6" />
            <span>Add Product</span>
          </Button>
          <Button
            variant="outline"
            className="h-24 flex-col gap-2"
            onClick={() => handleNavigation('/admin/categories/new')}
          >
            <FolderOpen className="h-6 w-6" />
            <span>Add Category</span>
          </Button>
          <Button
            variant="outline"
            className="h-24 flex-col gap-2"
            onClick={() => handleNavigation('/admin/import')}
          >
            <Upload className="h-6 w-6" />
            <span>Import CSV/Excel</span>
          </Button>
          <Button
            variant="outline"
            className="h-24 flex-col gap-2"
            onClick={() => handleNavigation('/admin/models')}
          >
            <Box className="h-6 w-6" />
            <span>Manage 3D Models</span>
          </Button>
        </CardContent>
      </Card>

      {/* Alerts Section */}
      {(analytics.lowStockCount > 0 || analytics.outOfStockCount > 0) && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <AlertTriangle className="h-5 w-5" />
              Inventory Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {analytics.lowStockCount > 0 && (
              <div
                className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-200 cursor-pointer hover:shadow-md transition-all"
                onClick={() => handleNavigation('/admin/inventory', 'low-stock')}
              >
                <div>
                  <p className="font-semibold text-orange-900">
                    {analytics.lowStockCount} products below reorder point
                  </p>
                  <p className="text-sm text-orange-700">
                    Stock quantity ≤ {lowStockThreshold} units
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-orange-600" />
              </div>
            )}
            {analytics.outOfStockCount > 0 && (
              <div
                className="flex items-center justify-between p-3 bg-white rounded-lg border border-red-200 cursor-pointer hover:shadow-md transition-all"
                onClick={() => handleNavigation('/admin/inventory', 'out-of-stock')}
              >
                <div>
                  <p className="font-semibold text-red-900">
                    {analytics.outOfStockCount} products out of stock
                  </p>
                  <p className="text-sm text-red-700">
                    Immediate restocking required
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-red-600" />
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
