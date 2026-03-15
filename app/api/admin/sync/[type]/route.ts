import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

/**
 * API endpoint for syncing data from external REST API
 * Supports future integration with live API endpoints
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ type: string }> }
) {
  try {
    const { type } = await params;
    const { endpoint } = await request.json();

    if (!endpoint) {
      return NextResponse.json(
        { success: false, error: 'Endpoint URL required' },
        { status: 400 }
      );
    }

    // Fetch data from external API
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Add authentication headers if needed
        // 'Authorization': `Bearer ${process.env.API_TOKEN}`,
      },
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const externalData = await response.json();

    // Validate and transform data as needed
    // This is where you'd apply your schema validation
    const validatedData = Array.isArray(externalData) ? externalData : [externalData];

    // Save to local JSON file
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

    // Merge data
    const dataMap = new Map(existingData.map((item: any) => [item.id, item]));
    validatedData.forEach((item: any) => {
      dataMap.set(item.id, {
        ...dataMap.get(item.id),
        ...item,
        metadata: {
          ...item.metadata,
          syncedAt: new Date().toISOString(),
          source: 'api',
        },
      });
    });

    const mergedData = Array.from(dataMap.values());

    // Write to file
    await fs.writeFile(filePath, JSON.stringify(mergedData, null, 2));

    return NextResponse.json({
      success: true,
      synced: validatedData.length,
      total: mergedData.length,
      message: `Successfully synced ${validatedData.length} ${type} from API`,
    });
  } catch (error) {
    console.error('API sync error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'API sync failed',
      },
      { status: 500 }
    );
  }
}
