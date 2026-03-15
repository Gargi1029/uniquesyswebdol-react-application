'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSkuAssets } from '@/src/features/admin/hooks/useSkuAssets';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  ArrowLeft,
  Box,
  Image as ImageIcon,
  FolderOpen,
  CheckCircle2,
  XCircle,
  Copy,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import ProductViewer from '@/src/features/3d-viewer/components/ProductViewer';
import { extractSkuFromRoute } from '@/src/lib/sku-asset-resolver-client';

interface SkuDetailPageProps {
  params: Promise<{ sku: string }>;
}

export default function SkuDetailPage({ params }: SkuDetailPageProps) {
  const resolvedParams = use(params);
  const sku = extractSkuFromRoute(resolvedParams.sku);
  const router = useRouter();
  
  const {
    baseDir,
    modelsDir,
    imagesDir,
    model,
    images,
    thumbnail,
    hasModel,
    hasImages,
    isLoading,
    error,
    refresh,
  } = useSkuAssets(sku);

  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  if (isLoading) {
    return <SkuDetailSkeleton />;
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">SKU: {sku}</h1>
          <p className="text-muted-foreground mt-1">Asset details and file paths</p>
        </div>
        <Button variant="outline" size="sm" onClick={refresh}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Status Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">3D Model Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {hasModel ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span className="font-semibold text-green-700">Available</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-600" />
                  <span className="font-semibold text-red-700">Not Found</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Images Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {hasImages ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span className="font-semibold text-green-700">
                    {images.length} found
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-600" />
                  <span className="font-semibold text-red-700">None Found</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Base Directory</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="outline" className="font-mono text-xs">
              {baseDir}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* 3D Model Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Box className="h-5 w-5 text-purple-600" />
                3D Model
              </CardTitle>
              <CardDescription>Product 3D visualization</CardDescription>
            </div>
            {model && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(model, 'model')}
              >
                {copied === 'model' ? 'Copied!' : <Copy className="h-4 w-4" />}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {hasModel && model ? (
            <div className="space-y-4">
              <div className="rounded-lg overflow-hidden border aspect-video">
                <ProductViewer
                  modelPath={model}
                  className="h-full"
                  autoRotate={true}
                  enableZoom={true}
                />
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm font-semibold mb-2">Model Path:</p>
                <code className="text-xs bg-white p-2 rounded border block break-all">
                  {model}
                </code>
                <Button
                  variant="link"
                  size="sm"
                  className="mt-2 p-0"
                  onClick={() => window.open(model, '_blank')}
                >
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Open in new tab
                </Button>
              </div>
            </div>
          ) : (
            <Alert>
              <XCircle className="h-4 w-4" />
              <AlertTitle>No 3D Model Found</AlertTitle>
              <AlertDescription>
                Expected location: <code className="text-xs">{modelsDir}/product.glb</code>
                <br />
                <span className="text-sm mt-2 block">
                  Add a <strong>product.glb</strong> file to this directory.
                </span>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Images Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-blue-600" />
                Product Images
              </CardTitle>
              <CardDescription>All images in SKU folder</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {hasImages ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {images.map((image, idx) => (
                  <div
                    key={idx}
                    className="relative group rounded-lg overflow-hidden border aspect-square bg-gray-100"
                  >
                    <img
                      src={image}
                      alt={`${sku} - ${idx + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        console.warn(`Failed to load inventory image ${idx + 1} for ${sku}`);
                        e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23e5e7eb' width='100' height='100'/%3E%3C/svg%3E";
                      }}
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => copyToClipboard(image, `image-${idx}`)}
                      >
                        {copied === `image-${idx}` ? 'Copied!' : 'Copy Path'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <p className="text-sm font-semibold">Image Paths:</p>
                {images.map((image, idx) => (
                  <code
                    key={idx}
                    className="text-xs bg-white p-2 rounded border block break-all"
                  >
                    {image}
                  </code>
                ))}
              </div>
            </div>
          ) : (
            <Alert>
              <XCircle className="h-4 w-4" />
              <AlertTitle>No Images Found</AlertTitle>
              <AlertDescription>
                Expected location: <code className="text-xs">{imagesDir}/</code>
                <br />
                <span className="text-sm mt-2 block">
                  Add image files (jpg, png, webp) to this directory.
                </span>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* File Structure Guide */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <FolderOpen className="h-5 w-5" />
            Expected File Structure
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="bg-white rounded-lg p-4 border">
            <pre className="text-xs font-mono">
              {`/public/assets/products/${sku}/
├── /models/
│   └── product.glb        ← 3D model file
└── /images/
    ├── thumbnail.jpg      ← Primary image
    ├── image-1.jpg        ← Additional images
    └── image-2.jpg`}
            </pre>
          </div>
          <p className="text-sm text-blue-800">
            💡 <strong>Tip:</strong> Simply drop files into these folders. The system will
            automatically detect and display them.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function SkuDetailSkeleton() {
  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 flex-1" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-96" />
      <Skeleton className="h-64" />
    </div>
  );
}
