'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Product, Category } from '@/src/types/product.types';

interface DraftState {
  products: Product[];
  categories: Category[];
  isModified: boolean;
}

interface DraftContextType {
  // Draft state
  draft: DraftState;
  published: DraftState;
  
  // State management
  isModified: boolean;
  hasUnpublishedChanges: boolean;
  
  // Actions
  updateProduct: (id: string, data: Partial<Product>) => void;
  updateCategory: (id: string, data: Partial<Category>) => void;
  deleteProduct: (id: string) => void;
  deleteCategory: (id: string) => void;
  addProduct: (product: Product) => void;
  addCategory: (category: Category) => void;
  
  // Draft management
  publish: () => Promise<void>;
  discardChanges: () => void;
  loadData: (products: Product[], categories: Category[]) => void;
  
  // Preview
  previewChanges: () => {
    added: { products: Product[]; categories: Category[] };
    modified: { products: Product[]; categories: Category[] };
    deleted: { products: string[]; categories: string[] };
  };
}

const DraftContext = createContext<DraftContextType | undefined>(undefined);

export function DraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<DraftState>({
    products: [],
    categories: [],
    isModified: false,
  });

  const [published, setPublished] = useState<DraftState>({
    products: [],
    categories: [],
    isModified: false,
  });

  // Load initial data
  const loadData = useCallback((products: Product[], categories: Category[]) => {
    const initialState = {
      products,
      categories,
      isModified: false,
    };
    setDraft(initialState);
    setPublished(initialState);
  }, []);

  // Update product in draft
  const updateProduct = useCallback((id: string, data: Partial<Product>) => {
    setDraft((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...data } : p)),
      isModified: true,
    }));
  }, []);

  // Update category in draft
  const updateCategory = useCallback((id: string, data: Partial<Category>) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, ...data } : c)),
      isModified: true,
    }));
  }, []);

  // Delete product
  const deleteProduct = useCallback((id: string) => {
    setDraft((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      isModified: true,
    }));
  }, []);

  // Delete category
  const deleteCategory = useCallback((id: string) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
      isModified: true,
    }));
  }, []);

  // Add product
  const addProduct = useCallback((product: Product) => {
    setDraft((prev) => ({
      ...prev,
      products: [...prev.products, product],
      isModified: true,
    }));
  }, []);

  // Add category
  const addCategory = useCallback((category: Category) => {
    setDraft((prev) => ({
      ...prev,
      categories: [...prev.categories, category],
      isModified: true,
    }));
  }, []);

  // Preview changes
  const previewChanges = useCallback(() => {
    const addedProducts = draft.products.filter(
      (dp) => !published.products.find((pp) => pp.id === dp.id)
    );
    const addedCategories = draft.categories.filter(
      (dc) => !published.categories.find((pc) => pc.id === dc.id)
    );

    const modifiedProducts = draft.products.filter((dp) => {
      const pp = published.products.find((p) => p.id === dp.id);
      return pp && JSON.stringify(pp) !== JSON.stringify(dp);
    });

    const modifiedCategories = draft.categories.filter((dc) => {
      const pc = published.categories.find((c) => c.id === dc.id);
      return pc && JSON.stringify(pc) !== JSON.stringify(dc);
    });

    const deletedProducts = published.products
      .filter((pp) => !draft.products.find((dp) => dp.id === pp.id))
      .map((p) => p.id);

    const deletedCategories = published.categories
      .filter((pc) => !draft.categories.find((dc) => dc.id === pc.id))
      .map((c) => c.id);

    return {
      added: { products: addedProducts, categories: addedCategories },
      modified: { products: modifiedProducts, categories: modifiedCategories },
      deleted: { products: deletedProducts, categories: deletedCategories },
    };
  }, [draft, published]);

  // Publish changes
  const publish = useCallback(async () => {
    try {
      // Save products
      const productsResponse = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft.products),
      });

      if (!productsResponse.ok) {
        throw new Error('Failed to save products');
      }

      // Save categories
      const categoriesResponse = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft.categories),
      });

      if (!categoriesResponse.ok) {
        throw new Error('Failed to save categories');
      }

      // Update published state
      setPublished({ ...draft, isModified: false });
      setDraft((prev) => ({ ...prev, isModified: false }));
    } catch (error) {
      throw error;
    }
  }, [draft]);

  // Discard changes
  const discardChanges = useCallback(() => {
    setDraft(published);
  }, [published]);

  const value: DraftContextType = {
    draft,
    published,
    isModified: draft.isModified,
    hasUnpublishedChanges: draft.isModified,
    updateProduct,
    updateCategory,
    deleteProduct,
    deleteCategory,
    addProduct,
    addCategory,
    publish,
    discardChanges,
    loadData,
    previewChanges,
  };

  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

export function useDraft() {
  const context = useContext(DraftContext);
  if (!context) {
    throw new Error('useDraft must be used within a DraftProvider');
  }
  return context;
}
