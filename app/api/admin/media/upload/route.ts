import { NextRequest, NextResponse } from 'next/server'
import { mkdir, writeFile, rm, unlink } from 'fs/promises'
import path from 'path'
import { verifyAuth } from '@/lib/auth'
import {
  MediaUploadRequestSchema,
  MediaUploadResponseSchema,
} from '@/lib/cms-zod-schemas'

const UPLOADS_ROOT = path.join(process.cwd(), 'public', 'uploads', 'assets')
const MODELS_ROOT = path.join(process.cwd(), 'public', 'models')

type SharpModule = {
  default: (input?: Buffer) => {
    metadata: () => Promise<{ width?: number; height?: number }>
    resize: (opts: { width?: number; height?: number; fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside' }) => {
      webp: (opts?: { quality?: number }) => {
        toBuffer: () => Promise<Buffer>
      }
    }
    webp: (opts?: { quality?: number }) => {
      toBuffer: () => Promise<Buffer>
    }
  }
}

function generateAssetId() {
  return `ast_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

function getExt(fileName: string) {
  const ext = path.extname(fileName).replace('.', '').toLowerCase()
  return ext || 'bin'
}

function sanitizeSvg(svg: string): string {
  return svg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*['"][\s\S]*?['"]/gi, '')
    .replace(/\s(?:xlink:href|href)\s*=\s*['"]\s*javascript:[\s\S]*?['"]/gi, '')
}

async function maybeLoadSharp(): Promise<SharpModule | null> {
  try {
    const mod = (await import('sharp')) as unknown as SharpModule
    return mod
  } catch {
    return null
  }
}

async function writeVariantFiles({
  assetId,
  buffer,
  ext,
  mimeType,
}: {
  assetId: string
  buffer: Buffer
  ext: string
  mimeType: string
}) {
  const assetDir = path.join(UPLOADS_ROOT, assetId)
  await mkdir(assetDir, { recursive: true })

  const originalFilename = `original.${ext}`
  const originalPath = path.join(assetDir, originalFilename)
  await writeFile(originalPath, buffer)

  const originalUrl = `/uploads/assets/${assetId}/${originalFilename}`

  const isImage = mimeType.startsWith('image/')
  if (!isImage || mimeType === 'image/svg+xml') {
    return {
      originalUrl,
      webpUrl: undefined,
      variants: {
        thumbnail: originalUrl,
        mobile: originalUrl,
        desktop: originalUrl,
      },
    }
  }

  const sharp = await maybeLoadSharp()
  if (!sharp) {
    return {
      originalUrl,
      webpUrl: undefined,
      variants: {
        thumbnail: originalUrl,
        mobile: originalUrl,
        desktop: originalUrl,
      },
    }
  }

  const image = sharp.default(buffer)

  const webpBuffer = await image.webp({ quality: 85 }).toBuffer()
  const webpFilename = 'original.webp'
  await writeFile(path.join(assetDir, webpFilename), webpBuffer)

  const presetDefs = {
    thumbnail: { width: 320, height: 320 as number | undefined, fit: 'cover' as const },
    mobile: { width: 768, height: 432 as number | undefined, fit: 'cover' as const },
    desktop: { width: 1920, height: 1080 as number | undefined, fit: 'cover' as const },
  }

  const variantEntries = await Promise.all(
    Object.entries(presetDefs).map(async ([key, preset]) => {
      const variantBuffer = await sharp.default(buffer)
        .resize({ width: preset.width, height: preset.height, fit: preset.fit })
        .webp({ quality: 85 })
        .toBuffer()

      const fileName = `${key}.webp`
      await writeFile(path.join(assetDir, fileName), variantBuffer)
      return [key, `/uploads/assets/${assetId}/${fileName}`] as const
    })
  )

  const variants = Object.fromEntries(variantEntries)

  return {
    originalUrl,
    webpUrl: `/uploads/assets/${assetId}/${webpFilename}`,
    variants: {
      thumbnail: variants.thumbnail,
      mobile: variants.mobile,
      desktop: variants.desktop,
    },
  }
}

export async function POST(request: NextRequest) {
  if (!verifyAuth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const kind = (formData.get('kind') as string | null) ?? 'image'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const parsed = MediaUploadRequestSchema.safeParse({
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      kind,
    })

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid upload payload', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const requestData = parsed.data
    const allowedMimes = [
      'image/png',
      'image/jpeg',
      'image/webp',
      'image/svg+xml',
      'model/gltf-binary',
      'application/pdf',
      'application/octet-stream',
      'video/mp4',
    ]

    const isGlbByName = requestData.fileName.toLowerCase().endsWith('.glb')

    if (!allowedMimes.includes(requestData.mimeType) && !isGlbByName) {
      return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 })
    }

    let buffer = Buffer.from(await file.arrayBuffer())
    let isSvgSanitized = false

    if (requestData.mimeType === 'image/svg+xml') {
      const sanitized = sanitizeSvg(buffer.toString('utf-8'))
      buffer = Buffer.from(sanitized, 'utf-8')
      isSvgSanitized = true
    }

    const assetId = generateAssetId()
    const ext = getExt(requestData.fileName)

    const generated = await writeVariantFiles({
      assetId,
      buffer,
      ext,
      mimeType: requestData.mimeType,
    })

    const responsePayload = {
      assetId,
      originalUrl: generated.originalUrl,
      webpUrl: generated.webpUrl,
      variants: generated.variants,
      isSvgSanitized,
    }

    const validatedResponse = MediaUploadResponseSchema.safeParse(responsePayload)
    if (!validatedResponse.success) {
      return NextResponse.json(
        { error: 'Generated response failed validation', details: validatedResponse.error.flatten() },
        { status: 500 }
      )
    }

    return NextResponse.json(validatedResponse.data)
  } catch (error) {
    console.error('Unified media upload failed:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Upload failed' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  if (!verifyAuth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json().catch(() => null)
    const mediaUrl = body?.url as string | undefined

    if (!mediaUrl || typeof mediaUrl !== 'string') {
      return NextResponse.json({ error: 'url is required' }, { status: 400 })
    }

    if (!mediaUrl.startsWith('/')) {
      return NextResponse.json({ error: 'Only local media URLs can be deleted' }, { status: 400 })
    }

    // Remove full asset folder for unified uploads
    const assetMatch = mediaUrl.match(/^\/uploads\/assets\/([^/]+)\//)
    if (assetMatch?.[1]) {
      const assetId = assetMatch[1]
      const assetDir = path.join(UPLOADS_ROOT, assetId)
      await rm(assetDir, { recursive: true, force: true })
      return NextResponse.json({ success: true, removed: assetDir })
    }

    // Backward-compatible support for legacy /models/*.glb
    if (mediaUrl.startsWith('/models/')) {
      const filename = path.basename(mediaUrl)
      if (!filename.toLowerCase().endsWith('.glb')) {
        return NextResponse.json({ error: 'Only .glb model files can be deleted' }, { status: 400 })
      }

      const target = path.join(MODELS_ROOT, filename)
      await unlink(target)
      return NextResponse.json({ success: true, removed: target })
    }

    return NextResponse.json({ error: 'Unsupported media URL path' }, { status: 400 })
  } catch (error) {
    console.error('Unified media delete failed:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Delete failed' },
      { status: 500 }
    )
  }
}
