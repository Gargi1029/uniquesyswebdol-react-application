import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { ProductCsvRow } from '@/src/types/product.types';

export async function POST(request: NextRequest) {
  try {
    const { data } = await request.json();

    if (!data || !Array.isArray(data)) {
      return NextResponse.json(
        { success: false, error: 'Invalid data format' },
        { status: 400 }
      );
    }

    // Load existing products
    const productsPath = path.join(process.cwd(), 'data', 'products.json');
    let existingProducts = [];

    try {
      const fileContent = fs.readFileSync(productsPath, 'utf-8');
      existingProducts = JSON.parse(fileContent);
    } catch (error) {
      console.log('No existing products file, creating new one');
    }

    // Convert CSV rows to Product objects
    const newProducts = data.map((row: ProductCsvRow) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      category: row.category,
      subcategory: row.subcategory,
      price: row.price,
      originalPrice: row.originalPrice,
      description: row.description,
      specifications: {},
      features: row.features || [],
      images: row.images || [],
      thumbnail: row.thumbnail,
      modelPath: row.modelPath,
      inStock: row.inStock ?? true,
      stockQuantity: row.stockQuantity,
      tags: row.tags || [],
      metadata: {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    }));

    // Merge with existing products (update or add)
    const productMap = new Map(existingProducts.map((p: any) => [p.id, p]));
    newProducts.forEach((product) => {
      productMap.set(product.id, product);
    });

    const updatedProducts = Array.from(productMap.values());

    // Save to file
    fs.writeFileSync(productsPath, JSON.stringify(updatedProducts, null, 2), 'utf-8');

    return NextResponse.json({
      success: true,
      message: `Successfully imported ${newProducts.length} products`,
      imported: newProducts.length,
      total: updatedProducts.length,
    });
  } catch (error: any) {
    console.error('Import error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
