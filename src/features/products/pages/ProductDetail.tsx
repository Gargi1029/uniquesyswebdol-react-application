'use client';

import { use } from 'react';
import { useProduct } from '@/src/features/products/hooks/useProductQueries';
import ProductViewer from '@/src/features/3d-viewer/components/ProductViewer';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { ShoppingCart, Check, Box, Package, Truck } from 'lucide-react';
import { useState } from 'react';

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const resolvedParams = use(params);
  const { data: product, isLoading } = useProduct(resolvedParams.id);
  const [selectedImage, setSelectedImage] = useState(0);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    return (
      <div className="container mx-auto py-16 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Column - Visual Content */}
        <div className="space-y-4">
          <Tabs defaultValue={product.modelPath ? '3d' : 'images'}>
            <TabsList className="grid w-full grid-cols-2">
              {product.modelPath && (
                <TabsTrigger value="3d">
                  <Box className="mr-2 h-4 w-4" />
                  3D Model
                </TabsTrigger>
              )}
              <TabsTrigger value="images">
                <Package className="mr-2 h-4 w-4" />
                Images
              </TabsTrigger>
            </TabsList>

            {product.modelPath && (
              <TabsContent value="3d" className="mt-4">
                <div className="rounded-lg overflow-hidden border">
                  <ProductViewer
                    modelPath={product.modelPath}
                    className="aspect-square"
                    autoRotate={true}
                    enableZoom={true}
                    showControls={true}
                  />
                </div>
              </TabsContent>
            )}

            <TabsContent value="images" className="mt-4 space-y-4">
              {/* Main Image */}
              <div className="relative aspect-square rounded-lg overflow-hidden border bg-gray-100">
                <Image
                  src={product.images[selectedImage] || product.thumbnail}
                  alt={product.name}
                  fill
                  className="object-cover"
                  priority
                />
              </div>

              {/* Image Thumbnails */}
              {product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.images.map((image, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                        selectedImage === idx
                          ? 'border-primary'
                          : 'border-transparent hover:border-gray-300'
                      }`}
                    >
                      <Image
                        src={image}
                        alt={`${product.name} - Image ${idx + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column - Product Info */}
        <div className="space-y-6">
          {/* Title & Category */}
          <div>
            <Badge className="mb-2">{product.category}</Badge>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              {product.name}
            </h1>
            {product.tags && product.tags.length > 0 && (
              <div className="flex gap-2 flex-wrap mt-3">
                {product.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold">₹{product.price.toLocaleString()}</span>
            {product.originalPrice && (
              <>
                <span className="text-xl text-muted-foreground line-through">
                  ₹{product.originalPrice.toLocaleString()}
                </span>
                <Badge variant="destructive">
                  {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                </Badge>
              </>
            )}
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-2">
            {product.inStock ? (
              <>
                <Check className="h-5 w-5 text-green-600" />
                <span className="text-green-600 font-medium">In Stock</span>
                {product.stockQuantity && (
                  <span className="text-muted-foreground">
                    ({product.stockQuantity} available)
                  </span>
                )}
              </>
            ) : (
              <span className="text-red-600 font-medium">Out of Stock</span>
            )}
          </div>

          {/* Description */}
          <div>
            <h3 className="font-semibold text-lg mb-2">Description</h3>
            <p className="text-muted-foreground leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Features */}
          {product.features && product.features.length > 0 && (
            <div>
              <h3 className="font-semibold text-lg mb-2">Key Features</h3>
              <ul className="space-y-2">
                {product.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Specifications */}
          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-3">Specifications</h3>
                <dl className="space-y-2">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-2 border-b last:border-0">
                      <dt className="text-muted-foreground">{key}</dt>
                      <dd className="font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="space-y-3 pt-4">
            <Button size="lg" className="w-full" disabled={!product.inStock}>
              <ShoppingCart className="mr-2 h-5 w-5" />
              Add to Cart
            </Button>
            <Button size="lg" variant="outline" className="w-full">
              <Truck className="mr-2 h-5 w-5" />
              Check Delivery
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="container mx-auto py-8">
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <Skeleton className="aspect-square rounded-lg" />
          <div className="grid grid-cols-4 gap-2">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="aspect-square rounded-lg" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-12 w-1/2" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    </div>
  );
}
