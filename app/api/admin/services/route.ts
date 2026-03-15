import { type NextRequest } from "next/server"
import { verifyAuth } from "@/lib/auth"
import { readJSONFile, writeJSONFile, successResponse, errorResponse, validateRequest } from "@/lib/api-helpers"
import { validateServiceData, validateServicesArray } from "@/lib/validation-schemas"

export async function GET() {
  try {
    const services = await readJSONFile<any[]>('services.json')
    return successResponse(services)
  } catch (error) {
    return errorResponse("Failed to load services", 500, error)
  }
}

export async function POST(request: NextRequest) {
  if (!verifyAuth(request)) {
    return errorResponse("Unauthorized", 401)
  }

  try {
    const services = await readJSONFile<any[]>('services.json')
    
    const newService = await validateRequest(request, validateServiceData)
    newService.updatedAt = new Date().toISOString()
    
    services.push(newService)
    await writeJSONFile('services.json', services)
    
    return successResponse(newService, 201)
  } catch (error) {
    return errorResponse("Failed to create service", 500, error)
  }
}

export async function PUT(request: NextRequest) {
  if (!verifyAuth(request)) {
    return errorResponse("Unauthorized", 401)
  }

  try {
    const services = await readJSONFile<any[]>('services.json')
    
    const updatedService = await validateRequest(request, validateServiceData)
    updatedService.updatedAt = new Date().toISOString()
    
    const index = services.findIndex((s: any) => s.id === updatedService.id)
    if (index === -1) {
      return errorResponse("Service not found", 404)
    }
    
    services[index] = updatedService
    await writeJSONFile('services.json', services)
    
    return successResponse(updatedService)
  } catch (error) {
    return errorResponse("Failed to update service", 500, error)
  }
}

export async function DELETE(request: NextRequest) {
  if (!verifyAuth(request)) {
    return errorResponse("Unauthorized", 401)
  }

  try {
    const url = new URL(request.url)
    const id = url.searchParams.get('id')

    if (!id) {
      return errorResponse("Service ID required", 400)
    }

    const services = await readJSONFile<any[]>('services.json')
    
    const filtered = services.filter((s: any) => s.id !== id)
    
    if (filtered.length === services.length) {
      return errorResponse("Service not found", 404)
    }
    
    await writeJSONFile('services.json', filtered)
    
    return successResponse({ success: true })
  } catch (error) {
    return errorResponse("Failed to delete service", 500, error)
  }
}
