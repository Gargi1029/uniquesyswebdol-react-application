# Page Images Management System

## Overview
A comprehensive image management system that allows admins to upload and manage images for different sections of each website page. Customers see these dynamically loaded images on the public-facing website.

## Features

### Admin Panel
- **Page Images Tab** - Manage images for all website pages
- **Select Page** - Choose which page to manage (Home, About, Products, Services, Contact, Careers, Downloads)
- **Upload Images** - Upload images for specific sections of each page
- **Preview & Delete** - View thumbnail previews and remove images
- **Multiple Images per Section** - Upload multiple versions for A/B testing or different versions

### Supported Pages
1. **Home Page** - Hero Banner, About Section, Industries, Products Preview
2. **About Page** - Hero Banner, Company Overview, Team, Highlights
3. **Products Page** - Hero Banner, Product List, Category Images
4. **Services Page** - Hero Banner, Service Cards
5. **Contact Page** - Hero Banner, Map, Office Image
6. **Careers Page** - Hero Banner, Job Listings
7. **Downloads Page** - Hero Banner, Resources

## How to Use

### For Admin Users

1. **Login to Admin Panel**
2. **Click "Page Images" Tab** (new tab in dashboard)
3. **Select a Page** from the page selector buttons
4. **Click "Add Image"** button
5. **Fill in the form:**
   - **Section**: Choose which section of the page
   - **Select Image**: Upload your image file (JPG, PNG, GIF, WebP, etc.)
6. **Click "Upload Image"**
7. **Manage Images:**
   - View all uploaded images as thumbnail previews
   - See upload dates and filenames
   - Click "Delete" to remove an image

### For Customers (Public Site)

Images automatically appear on the website pages once uploaded:
- Navigate to any page (Home, About, Products, etc.)
- Images display in their designated sections
- Fresh images are fetched dynamically

## API Reference

### GET /api/admin/page-images
Fetch page images with optional filtering.

**Query Parameters:**
- `page` (optional) - Filter by page name
- `section` (optional) - Filter by section

**Response:**
```json
[
  {
    "id": "1705180000000-image.jpg",
    "page": "home",
    "section": "Hero Banner",
    "filename": "1705180000000-image.jpg",
    "url": "/page-images/1705180000000-image.jpg",
    "uploadedAt": "2026-01-19T10:30:00.000Z"
  }
]
```

### POST /api/admin/page-images
Upload a new image.

**Form Data:**
- `file` (File) - The image file to upload
- `page` (string) - Page name (home, about, products, etc.)
- `section` (string) - Section name within the page

**Response:**
```json
{
  "id": "1705180000000-image.jpg",
  "page": "home",
  "section": "Hero Banner",
  "filename": "1705180000000-image.jpg",
  "url": "/page-images/1705180000000-image.jpg",
  "uploadedAt": "2026-01-19T10:30:00.000Z"
}
```

### DELETE /api/admin/page-images
Delete an image.

**Query Parameters:**
- `filename` (string) - Filename to delete

**Response:**
```json
{ "success": true }
```

## Components & Hooks

### PageImagesManager Component
```tsx
import PageImagesManager from "@/components/admin/page-images-manager"

<PageImagesManager />
```

### usePageImages Hook
Fetch images in any component:

```tsx
import { usePageImages } from "@/hooks/use-page-images"

export function MyComponent() {
  const { images, loading, error, getImage } = usePageImages("home", "Hero Banner")
  
  const heroImage = getImage("Hero Banner")
  
  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  
  return (
    <div>
      {heroImage && (
        <img src={heroImage.url} alt="Hero Banner" />
      )}
    </div>
  )
}
```

## File Storage

- **Location**: `/public/page-images/`
- **Naming**: `{timestamp}-{filename}` (prevents duplicates)
- **Metadata**: Each image has a `.json` file with metadata
- **Supported Formats**: JPG, PNG, GIF, WebP, SVG, and other image formats

## Example: Using Images in Components

### Server Component (Next.js 13+)
```tsx
// app/home/page.tsx
import { getPageImage } from "@/lib/page-images"

export default async function HomePage() {
  const heroImage = await getPageImage("home", "Hero Banner")
  
  return (
    <section className="hero">
      {heroImage ? (
        <img src={heroImage.url} alt="Hero" />
      ) : (
        <div>Default hero content</div>
      )}
    </section>
  )
}
```

### Client Component
```tsx
"use client"

import { usePageImages } from "@/hooks/use-page-images"

export function HeroSection() {
  const { images, loading } = usePageImages("home")
  const heroImage = images.find(img => img.section === "Hero Banner")
  
  if (loading) return <div>Loading...</div>
  
  return (
    <section className="hero">
      {heroImage && (
        <img src={heroImage.url} alt="Hero" className="w-full h-auto" />
      )}
    </section>
  )
}
```

## Security

✅ **Protected Upload**: Only authenticated admin users can upload/delete
✅ **Client-Side Validation**: Images only accepted (file type checking)
✅ **Secure File Storage**: Files stored with timestamp prefixes
✅ **Metadata Tracking**: All uploads logged with metadata

## Performance

✅ **On-Demand Loading**: Images loaded only when needed
✅ **Optimized Metadata**: Metadata cached during session
✅ **Direct Serving**: Images served directly from public folder
✅ **Reusable Hook**: `usePageImages` can be used across components

## Directory Structure

```
app/
├── api/admin/page-images/route.ts    # API endpoint
components/admin/
├── page-images-manager.tsx            # Admin UI component
hooks/
├── use-page-images.ts                 # Client hook for fetching images
public/
├── page-images/                       # Image storage
│   ├── 1705180000000-image.jpg
│   ├── 1705180000000-image.jpg.json
│   └── ...
```

## Future Enhancements

- Image cropping/optimization in admin panel
- Alt text management per image
- Image ordering/priority
- Automatic image optimization
- WebP conversion
- Image CDN integration
- SEO metadata per image
