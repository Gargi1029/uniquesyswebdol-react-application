import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Product, Category, ProductManifest } from '@/src/types/product.types';

// ======================
// API FUNCTIONS
// ======================

async function fetchProducts(): Promise<Product[]> {
  const response = await fetch('/api/products');
  if (!response.ok) throw new Error('Failed to fetch products');
  return response.json();
}

async function fetchProductById(id: string): Promise<Product> {
  const response = await fetch(`/api/products/${id}`);
  if (!response.ok) throw new Error('Failed to fetch product');
  return response.json();
}

async function fetchCategories(): Promise<Category[]> {
  const response = await fetch('/api/categories');
  if (!response.ok) throw new Error('Failed to fetch categories');
  return response.json();
}

async function fetchManifest(): Promise<ProductManifest> {
  const response = await fetch('/api/manifest');
  if (!response.ok) throw new Error('Failed to fetch manifest');
  return response.json();
}

async function updateProduct(product: Product): Promise<Product> {
  const response = await fetch('/api/admin/products', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product),
  });
  if (!response.ok) throw new Error('Failed to update product');
  return response.json();
}

async function deleteProduct(id: string): Promise<void> {
  const response = await fetch(`/api/admin/products?id=${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete product');
}

// ======================
// REACT QUERY HOOKS
// ======================

export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ['products', id],
    queryFn: () => fetchProductById(id),
    enabled: !!id,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });
}

export function useManifest() {
  return useQuery({
    queryKey: ['manifest'],
    queryFn: fetchManifest,
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProduct,
    onSuccess: (data) => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['products', data.id] });
      queryClient.invalidateQueries({ queryKey: ['manifest'] });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['manifest'] });
    },
  });
}

// ======================
// PRODUCTS BY CATEGORY
// ======================

export function useProductsByCategory(categorySlug?: string) {
  const { data: products, ...rest } = useProducts();

  const filteredProducts = categorySlug
    ? products?.filter((p) => p.categoryId === categorySlug)
    : products;

  return {
    data: filteredProducts,
    ...rest,
  };
}

// ======================
// SEARCH & FILTER
// ======================

export function useProductSearch(searchTerm: string) {
  const { data: products, ...rest } = useProducts();

  const searchResults = products?.filter((product) => {
    const term = searchTerm.toLowerCase();
    return (
      product.name.toLowerCase().includes(term) ||
      product.description.toLowerCase().includes(term) ||
      product.slug.toLowerCase().includes(term) ||
      product.seriesNo.toLowerCase().includes(term)
    );
  });

  return {
    data: searchResults,
    ...rest,
  };
}
