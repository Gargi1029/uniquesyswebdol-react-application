'use client';

interface ProductImageProps {
  src: string;
  alt: string;
  productName: string;
}

export function ProductImage({ src, alt, productName }: ProductImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      className="absolute inset-0 w-full h-full object-contain p-4 group-hover:scale-105 transition-transform"
      onError={(e) => {
        console.warn(`Failed to load product image for ${productName}`);
        e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%234a9cd4' width='100' height='100'/%3E%3C/svg%3E";
      }}
    />
  );
}
