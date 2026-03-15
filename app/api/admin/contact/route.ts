import { readJSONFile, writeJSONFile, successResponse, errorResponse, validateRequest } from '@/lib/api-helpers';
import { validateContactData } from '@/lib/validation-schemas';

export async function GET() {
  try {
    const data = await readJSONFile('contact.json');
    return successResponse(data);
  } catch (error) {
    return errorResponse('Failed to load contact data', 500, error);
  }
}

export async function PUT(request: Request) {
  try {
    const body = await validateRequest(request, validateContactData);
    await writeJSONFile('contact.json', body);
    return successResponse({ success: true });
  } catch (error) {
    return errorResponse('Failed to update contact data', 500, error);
  }
}
