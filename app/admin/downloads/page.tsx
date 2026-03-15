'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Download, 
  Upload, 
  FileText, 
  Trash2, 
  Edit, 
  Search,
  Plus,
  File,
  Image as ImageIcon,
  FileSpreadsheet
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface DownloadItem {
  id: string;
  name: string;
  description: string;
  filename: string;
  size: string;
  type: string;
  downloads: number;
  uploadDate: string;
  category: string;
}

const mockDownloads: DownloadItem[] = [
  {
    id: '1',
    name: 'Product Catalog 2026',
    description: 'Complete product catalog with specifications',
    filename: 'catalog-2026.pdf',
    size: '5.2 MB',
    type: 'PDF',
    downloads: 1284,
    uploadDate: '2026-01-15',
    category: 'Catalogs'
  },
  {
    id: '2',
    name: 'Installation Guide',
    description: 'Step-by-step installation instructions',
    filename: 'installation-guide.pdf',
    size: '2.8 MB',
    type: 'PDF',
    downloads: 856,
    uploadDate: '2026-01-10',
    category: 'Guides'
  },
  {
    id: '3',
    name: 'Technical Specifications',
    description: 'Detailed technical specifications sheet',
    filename: 'tech-specs.xlsx',
    size: '1.5 MB',
    type: 'Excel',
    downloads: 645,
    uploadDate: '2026-01-08',
    category: 'Documentation'
  },
];

const getFileIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'pdf':
      return <FileText className="h-4 w-4" />;
    case 'excel':
    case 'xlsx':
      return <FileSpreadsheet className="h-4 w-4" />;
    case 'image':
    case 'jpg':
    case 'png':
      return <ImageIcon className="h-4 w-4" />;
    default:
      return <File className="h-4 w-4" />;
  }
};

export default function DownloadsPage() {
  const [downloads, setDownloads] = useState<DownloadItem[]>(mockDownloads);
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);

  const filteredDownloads = downloads.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">
            Downloads Manager
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage customer-facing download files
          </p>
        </div>
        <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 h-9 bg-black text-white hover:bg-gray-800">
              <Upload className="h-4 w-4" />
              Upload File
            </Button>
          </DialogTrigger>
          <DialogContent className="admin-scope">
            <DialogHeader>
              <DialogTitle>Upload New File</DialogTitle>
              <DialogDescription>
                Add a new file for customers to download
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="file-name">File Name</Label>
                <Input id="file-name" placeholder="Enter file name" className="h-9 text-sm" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="file-description">Description</Label>
                <Textarea id="file-description" placeholder="Brief description" rows={3} className="text-sm" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="file-category">Category</Label>
                <Input id="file-category" placeholder="e.g., Catalogs, Guides" className="h-9 text-sm" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="file-upload">File</Label>
                <Input id="file-upload" type="file" className="h-9 text-sm" />
              </div>
              <Button className="w-full bg-black text-white hover:bg-gray-800">
                Upload
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border border-border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium" style={{ color: 'var(--admin-gray-600)' }}>
              Total Files
            </CardTitle>
            <Download className="h-4 w-4" style={{ color: 'var(--admin-gray-400)' }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: 'var(--admin-gray-900)' }}>
              {downloads.length}
            </div>
            <p className="text-xs" style={{ color: 'var(--admin-success)' }}>Active downloads</p>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium" style={{ color: 'var(--admin-gray-600)' }}>
              Total Downloads
            </CardTitle>
            <FileText className="h-4 w-4" style={{ color: 'var(--admin-gray-400)' }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: 'var(--admin-gray-900)' }}>
              {downloads.reduce((acc, item) => acc + item.downloads, 0).toLocaleString()}
            </div>
            <p className="text-xs" style={{ color: 'var(--admin-gray-500)' }}>All time</p>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium" style={{ color: 'var(--admin-gray-600)' }}>
              Storage Used
            </CardTitle>
            <Upload className="h-4 w-4" style={{ color: 'var(--admin-gray-400)' }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: 'var(--admin-gray-900)' }}>9.5 MB</div>
            <p className="text-xs" style={{ color: 'var(--admin-gray-500)' }}>of unlimited</p>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <Card className="border border-border shadow-none">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4" style={{ color: 'var(--admin-gray-400)' }} />
            <Input
              placeholder="Search downloads by name, description, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-9 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Downloads Table */}
      <Card className="border border-border shadow-none">
        <CardHeader>
          <CardTitle className="text-base">All Downloads</CardTitle>
          <CardDescription>
            Manage and organize customer download files
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead>File</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Downloads</TableHead>
                <TableHead>Upload Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDownloads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8" style={{ color: 'var(--admin-gray-500)' }}>
                    No downloads found
                  </TableCell>
                </TableRow>
              ) : (
                filteredDownloads.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ 
                          background: 'var(--admin-gray-100)' 
                        }}>
                          {getFileIcon(item.type)}
                        </div>
                        <div>
                          <div className="font-medium" style={{ color: 'var(--admin-gray-900)' }}>
                            {item.name}
                          </div>
                          <div className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                            {item.description}
                          </div>
                          <div className="text-xs mt-1" style={{ color: 'var(--admin-gray-400)' }}>
                            {item.filename}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{item.category}</Badge>
                    </TableCell>
                    <TableCell style={{ color: 'var(--admin-gray-600)' }}>{item.size}</TableCell>
                    <TableCell style={{ color: 'var(--admin-gray-600)' }}>
                      {item.downloads.toLocaleString()}
                    </TableCell>
                    <TableCell style={{ color: 'var(--admin-gray-600)' }}>
                      {new Date(item.uploadDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Edit className="h-4 w-4" />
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
    </div>
  );
}
