import { type NextRequest } from "next/server"
import { verifyAuth } from "@/lib/auth"
import { readJSONFile, writeJSONFile, successResponse, errorResponse, validateRequest } from "@/lib/api-helpers"
import { validateJobData, validateCareersArray } from "@/lib/validation-schemas"

export async function GET() {
  try {
    const jobs = await readJSONFile<any[]>('careers.json')
    return successResponse(jobs)
  } catch (error) {
    return errorResponse("Failed to load careers", 500, error)
  }
}

export async function POST(request: NextRequest) {
  if (!verifyAuth(request)) {
    return errorResponse("Unauthorized", 401)
  }

  try {
    const jobs = await readJSONFile<any[]>('careers.json')
    
    const newJob = await validateRequest(request, validateJobData)
    newJob.updatedAt = new Date().toISOString()
    
    jobs.push(newJob)
    await writeJSONFile('careers.json', jobs)
    
    return successResponse(newJob, 201)
  } catch (error) {
    return errorResponse("Failed to create job posting", 500, error)
  }
}

export async function PUT(request: NextRequest) {
  if (!verifyAuth(request)) {
    return errorResponse("Unauthorized", 401)
  }

  try {
    const jobs = await readJSONFile<any[]>('careers.json')
    
    const updatedJob = await validateRequest(request, validateJobData)
    updatedJob.updatedAt = new Date().toISOString()
    
    const index = jobs.findIndex((j: any) => j.id === updatedJob.id)
    if (index === -1) {
      return errorResponse("Job not found", 404)
    }
    
    jobs[index] = updatedJob
    await writeJSONFile('careers.json', jobs)
    
    return successResponse(updatedJob)
  } catch (error) {
    return errorResponse("Failed to update job posting", 500, error)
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
      return errorResponse("Job ID required", 400)
    }

    const jobs = await readJSONFile<any[]>('careers.json')
    
    const filtered = jobs.filter((j: any) => j.id !== id)
    
    if (filtered.length === jobs.length) {
      return errorResponse("Job not found", 404)
    }
    
    await writeJSONFile('careers.json', filtered)
    
    return successResponse({ success: true })
  } catch (error) {
    return errorResponse("Failed to delete job posting", 500, error)
  }
}
