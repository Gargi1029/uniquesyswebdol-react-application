import { readJSONFile, writeJSONFile, successResponse, errorResponse, validateRequest } from '@/lib/api-helpers';
import { validateAboutData } from '@/lib/validation-schemas';

export async function GET() {
  try {
    const data = await readJSONFile('about.json');
    return successResponse(data);
  } catch (error) {
    return errorResponse('Failed to load about data', 500, error);
  }
}

export async function PUT(request: Request) {
  try {
    const body = await validateRequest(request, validateAboutData);
    await writeJSONFile('about.json', body);
    return successResponse({ success: true });
  } catch (error) {
    return errorResponse('Failed to update about data', 500, error);
  }
}
