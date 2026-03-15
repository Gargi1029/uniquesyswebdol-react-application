/**
 * Data access layer — server-side only.
 *
 * Categories: uses Shopify Storefront API when SHOPIFY_STORE_DOMAIN +
 * SHOPIFY_STOREFRONT_ACCESS_TOKEN are set; falls back to data/categories.json.
 *
 * All other data (products, orders) is read from / written to the JSON files
 * in the data/ directory.
 */

import path from 'path';
import { promises as fs } from 'fs';
import { fetchShopifyCategories, fetchShopifyProductsByCollection, fetchShopifyProduct, fetchShopifyProductById } from './shopify';

// ========================
// TYPES
// ========================

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  description?: string;
  seriesNo?: string;
  partNumberPrefix?: string;
  sku?: string;
  images?: string[];
  glbModel?: string;
  basePrice?: number;
  pricingEnabled?: boolean;
  configuration?: Record<string, string[]>;
  createdAt?: string;
  updatedAt?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
}

export interface Order {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  quantity?: string;
  partNumber?: string;
  description?: string;
  message?: string;
  cartItems?: unknown[];
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ========================
// HELPERS
// ========================

const dataPath = (file: string) => path.join(process.cwd(), 'data', file);

async function readJSON<T>(file: string): Promise<T[]> {
  const content = await fs.readFile(dataPath(file), 'utf-8');
  return JSON.parse(content) as T[];
}

async function writeJSON<T>(file: string, data: T[]): Promise<void> {
  await fs.writeFile(dataPath(file), JSON.stringify(data, null, 2), 'utf-8');
}

// ========================
// CATEGORIES
// ========================

/**
 * Returns categories from Shopify Storefront API (server-side) when env vars
 * are configured; otherwise falls back to data/categories.json.
 */
export async function getCategories(): Promise<Category[]> {
  if (process.env.SHOPIFY_STORE_DOMAIN && process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
    return fetchShopifyCategories();
  }
  return readJSON<Category>('categories.json');
}

export async function getCategory(id: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((c) => c.id === id) ?? null;
}

export async function updateCategory(id: string, data: Partial<Category>): Promise<Category | null> {
  const categories = await readJSON<Category>('categories.json');
  const idx = categories.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  categories[idx] = { ...categories[idx], ...data, updatedAt: new Date().toISOString() };
  await writeJSON('categories.json', categories);
  return categories[idx];
}

export async function deleteCategory(id: string): Promise<boolean> {
  const categories = await readJSON<Category>('categories.json');
  const filtered = categories.filter((c) => c.id !== id);
  if (filtered.length === categories.length) return false;
  await writeJSON('categories.json', filtered);
  return true;
}

// ========================
// PRODUCTS
// ========================

/**
 * Returns products from Shopify when a collection handle/id can be resolved,
 * otherwise falls back to data/products.json.
 */
export async function getProducts(): Promise<Product[]> {
  return readJSON<Product>('products.json');
}

/**
 * Returns products for a specific category. Uses Shopify Storefront API when
 * env vars are configured; falls back to data/products.json filtered by categoryId.
 */
export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  if (process.env.SHOPIFY_STORE_DOMAIN && process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
    const shopifyProducts = await fetchShopifyProductsByCollection(categorySlug);
    return shopifyProducts as unknown as Product[];
  }
  const products = await readJSON<Product>('products.json');
  const categories = await readJSON<{ id: string; slug: string }>('categories.json');
  const category = categories.find((c) => c.slug === categorySlug);
  if (!category) return [];
  return products.filter((p) => p.categoryId === category.id);
}

export async function getProduct(id: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((p) => p.id === id) ?? null;
}

/**
 * Returns a single product by Shopify GID. Used when the product ID is known
 * (e.g. passed from the category page via search params).
 */
export async function getProductById(shopifyId: string): Promise<Product | null> {
  if (process.env.SHOPIFY_STORE_DOMAIN && process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
    return fetchShopifyProductById(shopifyId) as unknown as Product | null;
  }
  // Shopify GIDs are not stored in local JSON — fall back to slug lookup via products.json
  return null;
}

/**
 * Returns a single product by slug/handle. Uses Shopify when env vars are
 * configured; falls back to data/products.json.
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (process.env.SHOPIFY_STORE_DOMAIN && process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
    const shopifyProduct = await fetchShopifyProduct(slug);
    return shopifyProduct as unknown as Product | null;
  }
  const products = await readJSON<Product>('products.json');
  return products.find((p) => p.slug === slug) ?? null;
}

export async function createProduct(data: Product): Promise<Product> {
  const products = await readJSON<Product>('products.json');
  const product = { ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  products.push(product);
  await writeJSON('products.json', products);
  return product;
}

export async function updateProduct(id: string, data: Partial<Product>): Promise<Product | null> {
  const products = await readJSON<Product>('products.json');
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  products[idx] = { ...products[idx], ...data, updatedAt: new Date().toISOString() };
  await writeJSON('products.json', products);
  return products[idx];
}

export async function deleteProduct(id: string): Promise<boolean> {
  const products = await readJSON<Product>('products.json');
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) return false;
  await writeJSON('products.json', filtered);
  return true;
}

// ========================
// ORDERS
// ========================

export async function getOrders(): Promise<Order[]> {
  return readJSON<Order>('orders.json');
}

export async function createOrder(data: Order): Promise<Order> {
  const orders = await readJSON<Order>('orders.json');
  const order = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  orders.push(order);
  await writeJSON('orders.json', orders);
  return order;
}

export async function updateOrder(id: string, data: Partial<Order>): Promise<Order | null> {
  const orders = await readJSON<Order>('orders.json');
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], ...data, updatedAt: new Date().toISOString() };
  await writeJSON('orders.json', orders);
  return orders[idx];
}
