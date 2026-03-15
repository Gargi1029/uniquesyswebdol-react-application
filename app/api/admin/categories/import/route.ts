import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { CategoryCsvRow } from '@/src/types/product.types';

export async function POST(request: NextRequest) {
  try {
    const { data } = await request.json();

    if (!data || !Array.isArray(data)) {
      return NextResponse.json(
        { success: false, error: 'Invalid data format' },
        { status: 400 }
      );
    }

    // Load existing categories
    const categoriesPath = path.join(process.cwd(), 'data', 'categories.json');
    let existingCategories = [];

    try {
      const fileContent = fs.readFileSync(categoriesPath, 'utf-8');
      existingCategories = JSON.parse(fileContent);
    } catch (error) {
      console.log('No existing categories file, creating new one');
    }

    // Convert CSV rows to Category objects
    const newCategories = data.map((row: CategoryCsvRow) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      icon: row.icon,
      parentId: row.parentId,
      metadata: {
        order: row.order ?? 0,
        visible: row.visible ?? true,
      },
    }));

    // Merge with existing categories
    const categoryMap = new Map(existingCategories.map((c: any) => [c.id, c]));
    newCategories.forEach((category) => {
      categoryMap.set(category.id, category);
    });

    const updatedCategories = Array.from(categoryMap.values());

    // Save to file
    fs.writeFileSync(
      categoriesPath,
      JSON.stringify(updatedCategories, null, 2),
      'utf-8'
    );

    return NextResponse.json({
      success: true,
      message: `Successfully imported ${newCategories.length} categories`,
      imported: newCategories.length,
      total: updatedCategories.length,
    });
  } catch (error: any) {
    console.error('Import error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
