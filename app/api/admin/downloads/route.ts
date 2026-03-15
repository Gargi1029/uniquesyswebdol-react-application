import { type NextRequest } from "next/server"
import { isAuthenticated } from "@/lib/auth"
import { promises as fs } from "fs"
import path from "path"
import { readJSONFile, writeJSONFile, successResponse, errorResponse } from "@/lib/api-helpers"

const DOWNLOADS_DIR = path.join(process.cwd(), "public", "downloads")

interface DownloadItem {
  id: string
  name: string
  description: string
  category: string
  filename: string
  size: number
  uploadedAt: string
}

async function ensureDownloadsDir() {
  try {
    await fs.access(DOWNLOADS_DIR)
  } catch {
    await fs.mkdir(DOWNLOADS_DIR, { recursive: true })
  }
}

// GET - List all downloads
export async function GET() {
  try {
    const downloads = await readJSONFile<DownloadItem[]>('downloads.json')
    return successResponse(downloads)
  } catch (error) {
    return successResponse([]) // Return empty array if file doesn't exist
  }
}

// POST - Upload new download file
export async function POST(request: NextRequest) {
  try {
    if (!isAuthenticated()) {
      return errorResponse("Unauthorized", 401)
    }

    await ensureDownloadsDir()

    const formData = await request.formData()
    const file = formData.get("file") as File
    const name = formData.get("name") as string
    const description = formData.get("description") as string
    const category = formData.get("category") as string

    if (!file) {
      return errorResponse("No file provided", 400)
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    
    // Generate unique filename
    const timestamp = Date.now()
    const filename = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`
    const filePath = path.join(DOWNLOADS_DIR, filename)

    await fs.writeFile(filePath, buffer)

    // Update downloads.json
    const downloads = await readJSONFile<DownloadItem[]>('downloads.json').catch(() => [])
    
    const newDownload: DownloadItem = {
      id: timestamp.toString(),
      name: name || file.name,
      description: description || '',
      category: category || 'Other',
      filename,
      size: buffer.length,
      uploadedAt: new Date().toISOString()
    }

    downloads.push(newDownload)
    await writeJSONFile('downloads.json', downloads)

    return successResponse(newDownload, 201)
  } catch (error) {
    console.error("Error uploading file:", error)
    return errorResponse("Failed to upload file", 500, error)
  }
}

// DELETE - Remove a download file
export async function DELETE(request: NextRequest) {
  try {
    if (!isAuthenticated()) {
      return errorResponse("Unauthorized", 401)
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return errorResponse("No ID provided", 400)
    }

    const downloads = await readJSONFile<DownloadItem[]>('downloads.json')
    
    const download = downloads.find((d) => d.id === id)
    if (download) {
      // Delete file
      const filePath = path.join(DOWNLOADS_DIR, download.filename)
      try {
        await fs.unlink(filePath)
      } catch (error) {
        console.error('File deletion error:', error)
      }
    }

    const filtered = downloads.filter((d) => d.id !== id)
    await writeJSONFile('downloads.json', filtered)

    return successResponse({ success: true })
  } catch (error) {
    console.error("Error deleting file:", error)
    return errorResponse("Failed to delete file", 500, error)
  }
}
