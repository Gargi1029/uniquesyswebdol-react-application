'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  FolderTree, 
  Search, 
  Upload, 
  Image as ImageIcon, 
  FileText,
  Download,
  Eye,
  Trash2,
  FolderOpen,
  File
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

interface Asset {
  id: string;
  name: string;
  type: 'image' | 'document' | 'model';
  size: string;
  uploadDate: string;
  sku: string;
}

const mockAssets: Asset[] = [
  {
    id: '1',
    name: 'product-image-1.jpg',
    type: 'image',
    size: '2.4 MB',
    uploadDate: '2026-01-20',
    sku: 'SKU-001'
  },
  {
    id: '2',
    name: 'product-specs.pdf',
    type: 'document',
    size: '890 KB',
    uploadDate: '2026-01-19',
    sku: 'SKU-001'
  },
  {
    id: '3',
    name: 'model-3d.glb',
    type: 'model',
    size: '5.2 MB',
    uploadDate: '2026-01-18',
    sku: 'SKU-001'
  },
  {
    id: '4',
    name: 'hero-image.png',
    type: 'image',
    size: '3.1 MB',
    uploadDate: '2026-01-17',
    sku: 'SKU-002'
  },
  {
    id: '5',
    name: 'installation-guide.pdf',
    type: 'document',
    size: '1.2 MB',
    uploadDate: '2026-01-16',
    sku: 'SKU-002'
  },
];

const skuFolders = [
  { sku: 'SKU-001', name: 'Wireless Router AC1200', assets: 3 },
  { sku: 'SKU-002', name: 'Network Switch 24-Port', assets: 2 },
  { sku: 'SKU-003', name: 'Fiber Optic Cable 50m', assets: 4 },
  { sku: 'SKU-004', name: 'Modem VDSL2+', assets: 5 },
  { sku: 'SKU-005', name: 'Access Point Dual-Band', assets: 3 },
];

const getAssetIcon = (type: string) => {
  switch (type) {
    case 'image':
      return <ImageIcon className="h-4 w-4" />;
    case 'document':
      return <FileText className="h-4 w-4" />;
    case 'model':
      return <File className="h-4 w-4" />;
    default:
      return <File className="h-4 w-4" />;
  }
};

const getAssetColor = (type: string) => {
  switch (type) {
    case 'image':
      return 'var(--admin-primary)';
    case 'document':
      return 'var(--admin-error)';
    case 'model':
      return 'var(--admin-warning)';
    default:
      return 'var(--admin-gray-500)';
  }
};

export default function SkuAssetsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSku, setSelectedSku] = useState<string | null>(null);

  const filteredAssets = selectedSku
    ? mockAssets.filter((asset) => asset.sku === selectedSku)
    : mockAssets;

  const searchedAssets = filteredAssets.filter(
    (asset) =>
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">
            SKU Assets
          </h1>
          <p className="text-sm text-muted-foreground">
            Organized product assets by SKU structure
          </p>
        </div>
        <Button className="gap-2 h-9 bg-black text-white hover:bg-gray-800">
          <Upload className="h-4 w-4" />
          Upload Assets
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border border-border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium" style={{ color: 'var(--admin-gray-600)' }}>
              Total SKUs
            </CardTitle>
            <FolderTree className="h-4 w-4" style={{ color: 'var(--admin-gray-400)' }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: 'var(--admin-gray-900)' }}>
              {skuFolders.length}
            </div>
            <p className="text-xs" style={{ color: 'var(--admin-gray-500)' }}>Active products</p>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium" style={{ color: 'var(--admin-gray-600)' }}>
              Total Assets
            </CardTitle>
            <File className="h-4 w-4" style={{ color: 'var(--admin-gray-400)' }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: 'var(--admin-gray-900)' }}>
              {mockAssets.length}
            </div>
            <p className="text-xs" style={{ color: 'var(--admin-gray-500)' }}>Files managed</p>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium" style={{ color: 'var(--admin-gray-600)' }}>
              Images
            </CardTitle>
            <ImageIcon className="h-4 w-4" style={{ color: 'var(--admin-gray-400)' }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: 'var(--admin-gray-900)' }}>
              {mockAssets.filter((a) => a.type === 'image').length}
            </div>
            <p className="text-xs" style={{ color: 'var(--admin-gray-500)' }}>Product images</p>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium" style={{ color: 'var(--admin-gray-600)' }}>
              Storage Used
            </CardTitle>
            <Download className="h-4 w-4" style={{ color: 'var(--admin-gray-400)' }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: 'var(--admin-gray-900)' }}>15.2 MB</div>
            <p className="text-xs" style={{ color: 'var(--admin-gray-500)' }}>of unlimited</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="folders" className="space-y-6">
        <TabsList className="bg-muted/20 p-1">
          <TabsTrigger value="folders" className="gap-2">
            <FolderTree className="h-4 w-4" />
            By SKU Folder
          </TabsTrigger>
          <TabsTrigger value="all" className="gap-2">
            <File className="h-4 w-4" />
            All Assets
          </TabsTrigger>
        </TabsList>

        {/* Folder View */}
        <TabsContent value="folders" className="space-y-6">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">SKU Folders</CardTitle>
              <CardDescription>
                Browse assets organized by product SKU
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {skuFolders.map((folder) => (
                  <Card 
                    key={folder.sku} 
                    className="cursor-pointer border border-border/60 shadow-none transition-all hover:shadow-md"
                    onClick={() => setSelectedSku(folder.sku)}
                    style={{
                      borderColor: selectedSku === folder.sku ? 'var(--admin-primary)' : undefined,
                    }}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start gap-3">
                        <div 
                          className="flex h-12 w-12 items-center justify-center rounded-lg"
                          style={{ background: 'var(--admin-primary-muted)' }}
                        >
                          <FolderOpen 
                            className="h-6 w-6" 
                            style={{ color: 'var(--admin-primary)' }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-sm font-medium truncate" style={{ color: 'var(--admin-gray-900)' }}>
                            {folder.sku}
                          </CardTitle>
                          <CardDescription className="text-xs truncate">
                            {folder.name}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <span className="text-sm" style={{ color: 'var(--admin-gray-600)' }}>
                          {folder.assets} assets
                        </span>
                        <Badge variant="secondary">{folder.sku}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {selectedSku && (
            <Card className="border border-border shadow-none">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">Assets in {selectedSku}</CardTitle>
                    <CardDescription>
                      {filteredAssets.length} files in this SKU folder
                    </CardDescription>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="h-9"
                    onClick={() => setSelectedSku(null)}
                  >
                    Clear Filter
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>File</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Upload Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAssets.map((asset) => (
                      <TableRow key={asset.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div 
                              className="flex h-10 w-10 items-center justify-center rounded-lg"
                              style={{ 
                                background: 'var(--admin-gray-100)',
                                color: getAssetColor(asset.type)
                              }}
                            >
                              {getAssetIcon(asset.type)}
                            </div>
                            <span className="font-medium" style={{ color: 'var(--admin-gray-900)' }}>
                              {asset.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" style={{ textTransform: 'capitalize' }}>
                            {asset.type}
                          </Badge>
                        </TableCell>
                        <TableCell style={{ color: 'var(--admin-gray-600)' }}>{asset.size}</TableCell>
                        <TableCell style={{ color: 'var(--admin-gray-600)' }}>
                          {new Date(asset.uploadDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" style={{ color: 'var(--admin-error)' }}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* All Assets View */}
        <TabsContent value="all" className="space-y-6">
          <Card className="border border-border shadow-none">
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4" style={{ color: 'var(--admin-gray-400)' }} />
                <Input
                  placeholder="Search assets by name or SKU..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-9 text-sm"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">All Assets</CardTitle>
              <CardDescription>
                Complete list of all SKU assets
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead>File</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Upload Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {searchedAssets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8" style={{ color: 'var(--admin-gray-500)' }}>
                        No assets found
                      </TableCell>
                    </TableRow>
                  ) : (
                    searchedAssets.map((asset) => (
                      <TableRow key={asset.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div 
                              className="flex h-10 w-10 items-center justify-center rounded-lg"
                              style={{ 
                                background: 'var(--admin-gray-100)',
                                color: getAssetColor(asset.type)
                              }}
                            >
                              {getAssetIcon(asset.type)}
                            </div>
                            <span className="font-medium" style={{ color: 'var(--admin-gray-900)' }}>
                              {asset.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{asset.sku}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" style={{ textTransform: 'capitalize' }}>
                            {asset.type}
                          </Badge>
                        </TableCell>
                        <TableCell style={{ color: 'var(--admin-gray-600)' }}>{asset.size}</TableCell>
                        <TableCell style={{ color: 'var(--admin-gray-600)' }}>
                          {new Date(asset.uploadDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" style={{ color: 'var(--admin-error)' }}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
