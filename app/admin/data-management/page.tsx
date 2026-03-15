'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProducts, useCategories, useUpdateProduct, useDeleteProduct } from '@/src/features/products/hooks/useProductQueries';
import CsvUploader from '@/src/features/admin/components/CsvUploader';
import JsonTreeManager from '@/src/features/admin/components/JsonTreeManager';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RefreshCw, Database, Upload, TreePine, Package, FolderTree, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function DataManagementPage() {
  const router = useRouter();
  const { data: products, isLoading: loadingProducts, refetch: refetchProducts } = useProducts();
  const { data: categories, isLoading: loadingCategories, refetch: refetchCategories } = useCategories();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const { toast } = useToast();
  const [regenerating, setRegenerating] = useState(false);

  const handleProductUpdate = async (id: string, data: any) => {
    try {
      await updateProduct.mutateAsync(data);
      toast({
        title: 'Success',
        description: 'Product updated successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update product',
        variant: 'destructive',
      });
    }
  };

  const handleProductDelete = async (id: string) => {
    try {
      await deleteProduct.mutateAsync(id);
      toast({
        title: 'Success',
        description: 'Product deleted successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete product',
        variant: 'destructive',
      });
    }
  };

  const handleRegenerateManifest = async () => {
    setRegenerating(true);
    try {
      const response = await fetch('/api/manifest', { method: 'POST' });
      const result = await response.json();

      if (result.success) {
        toast({
          title: 'Success',
          description: 'Manifest regenerated successfully. Assets scanned and matched.',
        });
        refetchProducts();
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to regenerate manifest',
        variant: 'destructive',
      });
    } finally {
      setRegenerating(false);
    }
  };

  const handleCsvUploadComplete = (type: 'products' | 'categories') => {
    toast({
      title: 'Import Complete',
      description: `${type} have been successfully imported`,
    });

    if (type === 'products') {
      refetchProducts();
    } else {
      refetchCategories();
    }
  };

  if (loadingProducts || loadingCategories) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p>Loading data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto py-6 space-y-8">
        {/* Header Section */}
        <div className="rounded-lg border border-border bg-white p-6 shadow-none">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Data Management</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Import CSV data, manage product hierarchy, and regenerate asset manifest
              </p>
            </div>
            <div className="flex gap-3">
              <Button 
                onClick={() => router.push('/admin/products/add')}
                size="sm"
                className="h-9 bg-black text-white hover:bg-gray-800"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Product
              </Button>
              <Button 
                onClick={handleRegenerateManifest} 
                disabled={regenerating}
                size="sm"
                className="h-9"
                variant="outline"
              >
                <Database className="mr-2 h-4 w-4" />
                {regenerating ? 'Regenerating...' : 'Regenerate Manifest'}
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card 
            className="border border-border shadow-none hover:shadow-sm transition-shadow cursor-pointer"
            onClick={() => router.push('/admin/inventory')}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription className="text-sm font-medium text-muted-foreground">Total Products</CardDescription>
                <Package className="h-5 w-5 text-muted-foreground" />
              </div>
              <CardTitle className="text-3xl font-semibold text-gray-900">{products?.length || 0}</CardTitle>
              <p className="text-xs text-muted-foreground mt-2">Click to view all products</p>
            </CardHeader>
          </Card>
          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription className="text-sm font-medium text-muted-foreground">Total Categories</CardDescription>
                <FolderTree className="h-5 w-5 text-muted-foreground" />
              </div>
              <CardTitle className="text-3xl font-semibold text-gray-900">{categories?.length || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription className="text-sm font-medium text-muted-foreground">3D Models</CardDescription>
                <Database className="h-5 w-5 text-muted-foreground" />
              </div>
              <CardTitle className="text-3xl font-semibold text-gray-900">
                {products?.filter((p) => p.glbModel).length || 0}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="import" className="space-y-6">
          <TabsList className="bg-muted/20 p-1 rounded-lg border">
            <TabsTrigger value="import" className="data-[state=active]:bg-white">
              <Upload className="mr-2 h-4 w-4" />
              CSV Import
            </TabsTrigger>
            <TabsTrigger value="tree" className="data-[state=active]:bg-white">
              <TreePine className="mr-2 h-4 w-4" />
              Tree Manager
            </TabsTrigger>
          </TabsList>

          <TabsContent value="import" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <CsvUploader
                type="products"
                onUploadComplete={() => handleCsvUploadComplete('products')}
              />
              <CsvUploader
                type="categories"
                onUploadComplete={() => handleCsvUploadComplete('categories')}
              />
            </div>

            <Card className="border border-border shadow-none">
              <CardHeader className="border-b">
                <CardTitle className="text-base">Import Instructions</CardTitle>
                <CardDescription className="text-sm">
                  Follow these steps to successfully import your data
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-4 rounded-lg border border-border/60 bg-muted/20 p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-white text-sm font-bold flex-shrink-0">
                      1
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">Download CSV Template</h4>
                      <p className="text-sm text-gray-600">
                        Click "Download CSV Template" to get the correct format with all required columns
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 rounded-lg border border-border/60 bg-muted/20 p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-white text-sm font-bold flex-shrink-0">
                      2
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">Fill in Your Data</h4>
                      <p className="text-sm text-gray-600">
                        Use pipe <code className="bg-white px-1 py-0.5 rounded text-xs">|</code> separator for arrays (features, images, tags). Example: <code className="bg-white px-1 py-0.5 rounded text-xs">feat1|feat2|feat3</code>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 rounded-lg border border-border/60 bg-muted/20 p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-white text-sm font-bold flex-shrink-0">
                      3
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">Upload & Validate</h4>
                      <p className="text-sm text-gray-600">
                        Zod will validate all fields and show detailed errors if any issues are found
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 rounded-lg border border-border/60 bg-muted/20 p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-white text-sm font-bold flex-shrink-0">
                      4
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">Regenerate Manifest</h4>
                      <p className="text-sm text-gray-600">
                        Click "Regenerate Manifest" to scan and match assets automatically with your products
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tree" className="space-y-4">
            {products && categories && (
              <JsonTreeManager
                products={products}
                categories={categories}
                onUpdate={(type, id, data) => {
                  if (type === 'product') {
                    handleProductUpdate(id, data);
                  }
                }}
                onDelete={(type, id) => {
                  if (type === 'product') {
                    handleProductDelete(id);
                  }
                }}
              />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
