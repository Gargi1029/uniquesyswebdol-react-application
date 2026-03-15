'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Product } from '@/src/types/product.types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertTriangle,
  Search,
  Filter,
  Download,
  Edit,
  Plus,
  Upload,
  Box,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import ViewToggle, { ViewMode } from './ViewToggle';
import AccessibleImage from '@/src/components/accessibility/AccessibleImage';
import { announceToScreenReader } from '@/src/lib/accessibility';
import CsvUploader from './CsvUploader';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface InventoryManagementProps {
  products: Product[];
  filter?: 'all' | 'low-stock' | 'out-of-stock' | '3d-models';
  onEditProduct?: (product: Product) => void;
  onRefresh?: () => void;
}

export default function InventoryManagement({
  products,
  filter = 'all',
  onEditProduct,
  onRefresh,
}: InventoryManagementProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState(filter);
  const [lowStockThreshold, setLowStockThreshold] = useState(10);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    price: 0,
    inStock: true,
    stockQuantity: 0,
    sku: '',
    seriesNo: '',
    partNumberPrefix: '',
    glbModel: '',
    images: '',
  });

  // Filter products based on selected criteria
  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter((p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filters
    switch (selectedFilter) {
      case 'low-stock':
        filtered = filtered.filter((p) =>
          p.stockQuantity !== undefined && p.stockQuantity > 0 && p.stockQuantity <= lowStockThreshold
        );
        break;
      case 'out-of-stock':
        filtered = filtered.filter((p) => !p.inStock || p.stockQuantity === 0);
        break;
      case '3d-models':
        filtered = filtered.filter((p) => p.modelPath);
        break;
      default:
        break;
    }

    return filtered;
  }, [products, searchTerm, selectedFilter, lowStockThreshold]);

  // Get badge component for stock status
  const getStockBadge = (product: Product) => {
    if (!product.inStock || product.stockQuantity === 0) {
      return (
        <Badge variant="destructive" className="gap-1">
          <XCircle className="h-3 w-3" aria-hidden="true" />
          Out of Stock
        </Badge>
      );
    }

    if (product.stockQuantity !== undefined && product.stockQuantity <= lowStockThreshold) {
      return (
        <Badge variant="secondary" className="gap-1 bg-orange-100 text-orange-800">
          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
          Low Stock
        </Badge>
      );
    }

    return (
      <Badge variant="default" className="gap-1 bg-green-100 text-green-800">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        In Stock
      </Badge>
    );
  };

  // Handle view change with announcement
  const handleViewChange = (newView: ViewMode) => {
    setViewMode(newView);
    announceToScreenReader(
      `Switched to ${newView} view. Showing ${filteredProducts.length} products.`
    );
  };

  // Export filtered data to CSV
  const handleExport = () => {
    const headers = ['ID', 'Name', 'Category', 'Price', 'Stock', 'Status', 'Has 3D Model', 'Has Images'];
    const rows = filteredProducts.map((p) => [
      p.id,
      p.name,
      p.category,
      p.price,
      p.stockQuantity || 0,
      p.inStock ? 'In Stock' : 'Out of Stock',
      p.modelPath ? 'Yes' : 'No',
      p.images.length > 0 ? 'Yes' : 'No',
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory-${selectedFilter}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    announceToScreenReader('Inventory data exported successfully');
  };

  const handleEditClick = (product: Product) => {
    if (onEditProduct) {
      onEditProduct(product);
      return;
    }

    setEditingProduct(product);
    setEditForm({
      name: product.name || '',
      price: typeof (product as any).price === 'number' ? (product as any).price : 0,
      inStock: (product as any).inStock ?? true,
      stockQuantity: typeof (product as any).stockQuantity === 'number' ? (product as any).stockQuantity : 0,
      sku: (product as any).sku || '',
      seriesNo: (product as any).seriesNo || '',
      partNumberPrefix: (product as any).partNumberPrefix || '',
      glbModel: (product as any).glbModel || '',
      images: Array.isArray((product as any).images) ? (product as any).images.join('\n') : '',
    });
  };

  const handleSaveEdit = async () => {
    if (!editingProduct) return;
    setIsSaving(true);

    try {
      const response = await fetch('/api/admin/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editingProduct,
          name: editForm.name,
          price: editForm.price,
          inStock: editForm.inStock,
          stockQuantity: editForm.stockQuantity,
          sku: editForm.sku,
          seriesNo: editForm.seriesNo,
          partNumberPrefix: editForm.partNumberPrefix,
          glbModel: editForm.glbModel,
          images: editForm.images
            .split(/\r?\n|,/) 
            .map((value) => value.trim())
            .filter(Boolean),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update product');
      }

      announceToScreenReader('Product updated successfully');
      setEditingProduct(null);
      onRefresh?.();
    } catch (error) {
      console.error('Inventory update error:', error);
      announceToScreenReader('Failed to update product');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="space-y-6" role="region" aria-label="Inventory management">
      {/* Material Design 3 Header */}
      <Card 
        style={{
          border: '1px solid var(--admin-gray-200)',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          background: 'var(--admin-surface)',
          borderRadius: '12px'
        }}
      >
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <CardTitle className="text-2xl font-medium" style={{ color: 'var(--admin-gray-900)' }}>
                Inventory Management
              </CardTitle>
              <CardDescription className="mt-1" role="status" aria-live="polite" style={{ color: 'var(--admin-gray-600)' }}>
                {filteredProducts.length} of {products.length} products
                {selectedFilter !== 'all' && ` (${selectedFilter} filter)`}
              </CardDescription>
            </div>
            <div className="flex items-center gap-3">
              <ViewToggle currentView={viewMode} onViewChange={handleViewChange} />
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => router.push('/admin/products/add')}
                aria-label="Add inventory product"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Inventory
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => setIsUploadOpen(true)}
                aria-label="Upload inventory CSV"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Upload CSV
              </Button>
              <Button 
                onClick={handleExport} 
                className="gap-2"
                style={{
                  background: 'var(--admin-primary)',
                  color: 'white',
                  borderRadius: '8px',
                  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                }}
                aria-label="Export inventory data to CSV"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Material Design 3 Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search 
                className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" 
                style={{ color: 'var(--admin-gray-400)' }}
                aria-hidden="true" 
              />
              <Input
                type="text"
                placeholder="Search products by name, category, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                style={{
                  border: '1px solid var(--admin-gray-300)',
                  borderRadius: '8px',
                  background: 'var(--admin-surface)'
                }}
                aria-label="Search products"
              />
            </div>

            {/* Filter Dropdown */}
            <Select value={selectedFilter} onValueChange={(value: any) => setSelectedFilter(value)}>
              <SelectTrigger className="w-full md:w-[200px]" aria-label="Filter products">
                <Filter className="h-4 w-4 mr-2" aria-hidden="true" />
                <SelectValue placeholder="Filter by..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="low-stock">Low Stock</SelectItem>
                <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                <SelectItem value="3d-models">With 3D Models</SelectItem>
              </SelectContent>
            </Select>

            {/* Low Stock Threshold */}
            {selectedFilter === 'low-stock' && (
              <div className="flex items-center gap-2">
                <label htmlFor="threshold" className="text-sm text-muted-foreground whitespace-nowrap">
                  Threshold:
                </label>
                <Input
                  id="threshold"
                  type="number"
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(Number(e.target.value))}
                  className="w-20"
                  min="1"
                  aria-label="Low stock threshold quantity"
                />
              </div>
            )}
          </div>

          {/* Alert for filtered results */}
          {(selectedFilter === 'low-stock' || selectedFilter === 'out-of-stock') &&
            filteredProducts.length > 0 && (
              <div className="flex items-center gap-2 p-3 bg-orange-50 border border-orange-200 rounded-lg" role="alert">
                <AlertTriangle className="h-5 w-5 text-orange-600" aria-hidden="true" />
                <span className="text-sm text-orange-800 font-medium">
                  {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} {selectedFilter === 'low-stock' ? 'with low stock' : 'out of stock'}
                </span>
              </div>
            )}
        </CardContent>
      </Card>

      {/* Inventory Display - List or Thumbnail - Material Design 3 */}
      {viewMode === 'list' ? (
        <Card 
          style={{
            border: '1px solid var(--admin-gray-200)',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
            background: 'var(--admin-surface)',
            borderRadius: '12px',
            overflow: 'hidden'
          }}
        >
          <CardContent className="p-0">
            <div className="rounded-lg border-0 overflow-hidden">
              <Table aria-label="Product inventory table">
                <TableHeader>
                  <TableRow 
                    className="border-b-2"
                    style={{ 
                      background: 'var(--admin-gray-50)',
                      borderColor: 'var(--admin-gray-200)'
                    }}
                  >
                    <TableHead className="w-[100px] font-medium" scope="col" style={{ color: 'var(--admin-gray-700)' }}>ID</TableHead>
                    <TableHead scope="col" className="font-medium" style={{ color: 'var(--admin-gray-700)' }}>Product Name</TableHead>
                    <TableHead scope="col" className="font-medium" style={{ color: 'var(--admin-gray-700)' }}>Category</TableHead>
                    <TableHead className="text-right font-medium" scope="col" style={{ color: 'var(--admin-gray-700)' }}>Price</TableHead>
                    <TableHead className="text-center font-medium" scope="col" style={{ color: 'var(--admin-gray-700)' }}>Stock</TableHead>
                    <TableHead className="text-center font-medium" scope="col" style={{ color: 'var(--admin-gray-700)' }}>Status</TableHead>
                    <TableHead className="text-center font-medium" scope="col" style={{ color: 'var(--admin-gray-700)' }}>3D Model</TableHead>
                    <TableHead className="text-center font-medium" scope="col" style={{ color: 'var(--admin-gray-700)' }}>Images</TableHead>
                    <TableHead className="text-right font-medium" scope="col" style={{ color: 'var(--admin-gray-700)' }}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                        No products found matching your criteria
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map((product) => (
                      <TableRow
                        key={product.id}
                        className="transition-colors"
                        style={{
                          borderBottom: '1px solid var(--admin-border-light)'
                        }}
                      >
                        <TableCell className="font-mono text-xs" style={{ color: 'var(--admin-text-tertiary)' }}>
                          {product.id.substring(0, 8)}
                        </TableCell>
                        <TableCell className="font-medium" style={{ color: 'var(--admin-text-primary)' }}>{product.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" style={{ color: 'var(--admin-text-secondary)', borderColor: 'var(--admin-border)' }}>{product.category}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold" style={{ color: 'var(--admin-text-primary)' }}>
                          ${product.price != null ? product.price.toFixed(2) : 'N/A'}
                        </TableCell>
                        <TableCell className="text-center" style={{ color: 'var(--admin-text-secondary)' }}>
                          {product.stockQuantity !== undefined ? (
                            <span
                              className={
                                product.stockQuantity <= lowStockThreshold
                                  ? 'font-semibold'
                                  : ''
                              }
                              style={{
                                color: product.stockQuantity <= lowStockThreshold ? 'var(--admin-warning)' : 'var(--admin-text-secondary)'
                              }}
                              aria-label={`Stock quantity: ${product.stockQuantity} units`}
                            >
                              {product.stockQuantity}
                            </span>
                          ) : (
                            <span style={{ color: 'var(--admin-text-quaternary)' }} aria-label="Stock quantity not available">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          {getStockBadge(product)}
                        </TableCell>
                        <TableCell className="text-center">
                          {product.modelPath ? (
                            <Box 
                              className="h-5 w-5 mx-auto" 
                              style={{ color: 'var(--admin-primary)' }}
                              aria-label="3D model available"
                            />
                          ) : (
                            <XCircle 
                              className="h-5 w-5 mx-auto" 
                              style={{ color: 'var(--admin-gray-300)' }}
                              aria-label="No 3D model"
                            />
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          {product.images && product.images.length > 0 ? (
                            <div className="flex items-center justify-center gap-1">
                              <ImageIcon className="h-4 w-4" style={{ color: 'var(--admin-info)' }} aria-hidden="true" />
                              <span className="text-xs" style={{ color: 'var(--admin-text-tertiary)' }}>
                                {product.images.length}
                              </span>
                              <span className="sr-only">{product.images.length} images available</span>
                            </div>
                          ) : (
                            <XCircle 
                              className="h-5 w-5 mx-auto" 
                              style={{ color: 'var(--admin-gray-300)' }}
                              aria-label="No images available"
                            />
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditClick(product)}
                            className="gap-1"
                            style={{ color: 'var(--admin-text-secondary)' }}
                            aria-label={`Edit ${product.name}`}
                          >
                            <Edit className="h-4 w-4" aria-hidden="true" />
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : (
        // Thumbnail View
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          role="list"
          aria-label="Product thumbnail grid"
        >
          {filteredProducts.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <p className="text-lg text-muted-foreground">No products found matching your criteria</p>
            </div>
          ) : (
            filteredProducts.map((product) => (
              <Card
                key={product.id}
                className="overflow-hidden hover:shadow-lg transition-shadow"
                role="listitem"
              >
                <div className="relative aspect-square bg-gray-100">
                  {product.thumbnail || (product.images && product.images[0]) ? (
                    <AccessibleImage
                      src={product.thumbnail || product.images[0]}
                      alt={`${product.name} product image`}
                      className="object-cover w-full h-full"
                      longDescription={`Product image for ${product.name}, priced at $${product.price != null ? product.price.toFixed(2) : 'N/A'}`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="h-16 w-16 text-gray-300" aria-label="No image available" />
                    </div>
                  )}
                  {product.modelPath && (
                    <Badge className="absolute top-2 right-2 gap-1" aria-label="3D model available">
                      <Box className="h-3 w-3" aria-hidden="true" />
                      3D
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4 space-y-3">
                  <div>
                    <h3 className="font-semibold text-lg line-clamp-2">{product.name}</h3>
                    <Badge variant="outline" className="mt-1">{product.category}</Badge>
                  </div>
                  
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold">${product.price != null ? product.price.toFixed(2) : 'N/A'}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="space-y-1">
                      {getStockBadge(product)}
                      {product.stockQuantity !== undefined && (
                        <p className="text-xs text-muted-foreground">
                          Stock: {product.stockQuantity} units
                        </p>
                      )}
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleEditClick(product)}
                    aria-label={`Edit ${product.name}`}
                  >
                    <Edit className="h-4 w-4 mr-2" aria-hidden="true" />
                    Edit Product
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
      </div>
    <Dialog open={!!editingProduct} onOpenChange={(open) => !open && setEditingProduct(null)}>
      <DialogContent className="max-w-xl bg-white text-slate-900">
        <DialogHeader>
          <DialogTitle>Edit Inventory</DialogTitle>
          <DialogDescription>
            Update inventory details and save changes.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="text-xs text-muted-foreground">SKU / ID: {editingProduct?.sku || editingProduct?.id}</div>
          <div className="space-y-2">
            <Label htmlFor="inventory-name">Product Name</Label>
            <Input
              id="inventory-name"
              value={editForm.name}
              onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="inventory-sku">SKU</Label>
              <Input
                id="inventory-sku"
                value={editForm.sku}
                onChange={(e) => setEditForm((prev) => ({ ...prev, sku: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="inventory-series">Series No</Label>
              <Input
                id="inventory-series"
                value={editForm.seriesNo}
                onChange={(e) => setEditForm((prev) => ({ ...prev, seriesNo: e.target.value }))}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="inventory-prefix">Part Number Prefix</Label>
            <Input
              id="inventory-prefix"
              value={editForm.partNumberPrefix}
              onChange={(e) => setEditForm((prev) => ({ ...prev, partNumberPrefix: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="inventory-price">Price</Label>
              <Input
                id="inventory-price"
                type="number"
                value={editForm.price}
                onChange={(e) => setEditForm((prev) => ({ ...prev, price: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="inventory-stock">Stock Quantity</Label>
              <Input
                id="inventory-stock"
                type="number"
                value={editForm.stockQuantity}
                onChange={(e) => setEditForm((prev) => ({ ...prev, stockQuantity: Number(e.target.value) }))}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="inventory-glb">GLB Model URL</Label>
            <Input
              id="inventory-glb"
              value={editForm.glbModel}
              onChange={(e) => setEditForm((prev) => ({ ...prev, glbModel: e.target.value }))}
            />
            {editForm.glbModel && (
              <a
                href={editForm.glbModel}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-600 hover:underline"
              >
                Preview GLB
              </a>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="inventory-images">Images (one URL per line)</Label>
            <Textarea
              id="inventory-images"
              rows={4}
              value={editForm.images}
              onChange={(e) => setEditForm((prev) => ({ ...prev, images: e.target.value }))}
              placeholder="https://example.com/image-1.jpg\nhttps://example.com/image-2.jpg"
            />
            {editForm.images.split(/\r?\n|,/).map((value) => value.trim()).filter(Boolean)[0] && (
              <img
                src={editForm.images.split(/\r?\n|,/).map((value) => value.trim()).filter(Boolean)[0]}
                alt="Product preview"
                className="h-20 w-20 rounded border object-cover"
              />
            )}
          </div>
          <div className="flex items-center justify-between rounded-lg border px-3 py-2">
            <div>
              <p className="text-sm font-medium">In Stock</p>
              <p className="text-xs text-muted-foreground">Toggle availability</p>
            </div>
            <Switch
              checked={editForm.inStock}
              onCheckedChange={(checked) => setEditForm((prev) => ({ ...prev, inStock: checked }))}
              aria-label="Toggle in stock"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditingProduct(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
      <DialogContent className="max-w-3xl bg-white text-slate-900">
        <DialogHeader>
          <DialogTitle>Upload Inventory CSV</DialogTitle>
          <DialogDescription>
            Import product inventory updates from a CSV file.
          </DialogDescription>
        </DialogHeader>
        <CsvUploader
          type="products"
          onUploadComplete={() => {
            setIsUploadOpen(false);
            onRefresh?.();
          }}
        />
      </DialogContent>
    </Dialog>
    </>
  );
}
