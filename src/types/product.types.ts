import { z } from 'zod';
import { Product as DbProduct } from '@/lib/db';

// ======================
// STRICT TYPESCRIPT INTERFACES
// ======================

// Re-export the actual Product type from db
export type Product = DbProduct;

// Legacy Product interface (kept for backwards compatibility with old code)
export interface LegacyProduct {
  id: string;
  sku: string; // SKU ID for asset folder structure
  name: string;
  slug: string;
  category: string;
  subcategory?: string;
  price: number;
  originalPrice?: number;
  description: string;
  specifications?: Record<string, string>;
  features?: string[];
  images: string[]; // Auto-resolved from /assets/products/[SKU]/images/
  thumbnail: string; // Auto-resolved from /assets/products/[SKU]/images/thumbnail.jpg
  modelPath?: string; // Auto-resolved from /assets/products/[SKU]/models/product.glb
  inStock: boolean;
  stockQuantity?: number;
  reorderPoint?: number; // Threshold for low stock alerts
  tags?: string[];
  metadata?: {
    createdAt: string;
    updatedAt: string;
    featured?: boolean;
    trending?: boolean;
  };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  parentId?: string | null;
  children?: Category[];
  productCount?: number;
  metadata?: {
    order: number;
    visible: boolean;
  };
}

export interface ProductManifest {
  version: string;
  lastUpdated: string;
  products: Product[];
  categories: Category[];
  assets: {
    images: AssetReference[];
    models: AssetReference[];
  };
}

export interface AssetReference {
  id: string;
  name: string;
  path: string;
  type: 'image' | 'model';
  size?: number;
  productId?: string;
}

// ======================
// ZOD SCHEMAS FOR CSV VALIDATION
// ======================

export const ProductCsvSchema = z.object({
  id: z.string().min(1, "Product ID is required"),
  sku: z.string().min(1, "SKU is required").regex(/^[A-Z0-9\-_]+$/i, "SKU must contain only letters, numbers, hyphens, and underscores"),
  name: z.string().min(1, "Product name is required"),
  slug: z.string().min(1, "Slug is required"),
  category: z.string().min(1, "Category is required"),
  subcategory: z.string().optional(),
  price: z.coerce.number().positive("Price must be positive"),
  originalPrice: z.coerce.number().positive().optional(),
  description: z.string().min(10, "Description must be at least 10 characters"),
  features: z.string().optional().transform((val) => val ? val.split('|').filter(Boolean) : []),
  images: z.string().optional().transform((val) => val ? val.split('|').filter(Boolean) : []),
  thumbnail: z.string().optional(),
  modelPath: z.string().optional(),
  inStock: z.coerce.boolean().default(true),
  stockQuantity: z.coerce.number().int().nonnegative().optional(),
  reorderPoint: z.coerce.number().int().positive().optional().default(10),
  tags: z.string().optional().transform((val) => val ? val.split('|').filter(Boolean) : []),
});

export type ProductCsvRow = z.infer<typeof ProductCsvSchema>;

export const CategoryCsvSchema = z.object({
  id: z.string().min(1, "Category ID is required"),
  name: z.string().min(1, "Category name is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional(),
  icon: z.string().optional(),
  parentId: z.string().nullable().optional(),
  order: z.coerce.number().int().default(0),
  visible: z.coerce.boolean().default(true),
});

export type CategoryCsvRow = z.infer<typeof CategoryCsvSchema>;

// ======================
// JSON TREE STRUCTURE
// ======================

export interface ProductTreeNode {
  id: string;
  name: string;
  type: 'category' | 'product';
  data: Category | Product;
  children?: ProductTreeNode[];
  expanded?: boolean;
}

// ======================
// API RESPONSE TYPES
// ======================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
