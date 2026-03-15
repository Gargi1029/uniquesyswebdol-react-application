import { NextRequest, NextResponse } from 'next/server';
import Papa from 'papaparse';
import { z } from 'zod';
import fs from 'fs/promises';
import path from 'path';

// Import validation schemas
import { ProductCsvSchema, CategoryCsvSchema } from '@/src/types/product.types';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as 'products' | 'categories';

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    // Read file content
    const fileContent = await file.text();

    // Parse CSV
    const parseResult = await new Promise((resolve, reject) => {
      Papa.parse(fileContent, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => resolve(results),
        error: (error) => reject(error),
      });
    });

    const { data } = parseResult as any;

    // Validate data
    const schema = type === 'products' ? ProductCsvSchema : CategoryCsvSchema;
    const validatedData = [];
    const errors = [];

    for (let i = 0; i < data.length; i++) {
      try {
        const validated = schema.parse(data[i]);
        validatedData.push(validated);
      } catch (err) {
        if (err instanceof z.ZodError) {
          errors.push({
            row: i + 2,
            errors: err.errors.map((e) => `${e.path.join('.')}: ${e.message}`),
          });
        }
      }
    }

    if (errors.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          validationErrors: errors,
        },
        { status: 400 }
      );
    }

    // Save to JSON file
    const dataDir = path.join(process.cwd(), 'data');
    const filePath = path.join(dataDir, `${type}.json`);

    // Read existing data
    let existingData = [];
    try {
      const existing = await fs.readFile(filePath, 'utf-8');
      existingData = JSON.parse(existing);
    } catch {
      // File doesn't exist, start fresh
    }

    // Merge or replace data (based on ID)
    const dataMap = new Map(existingData.map((item: any) => [item.id, item]));
    validatedData.forEach((item: any) => {
      dataMap.set(item.id, {
        ...dataMap.get(item.id),
        ...item,
        metadata: {
          ...dataMap.get(item.id)?.metadata,
          updatedAt: new Date().toISOString(),
        },
      });
    });

    const mergedData = Array.from(dataMap.values());

    // Write to file
    await fs.writeFile(filePath, JSON.stringify(mergedData, null, 2));

    return NextResponse.json({
      success: true,
      imported: validatedData.length,
      total: mergedData.length,
      message: `Successfully imported ${validatedData.length} ${type}`,
    });
  } catch (error) {
    console.error('Import error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Import failed',
      },
      { status: 500 }
    );
  }
}
