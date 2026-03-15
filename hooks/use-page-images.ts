import { useEffect, useState } from "react"

interface PageImage {
  id: string
  page: string
  section: string
  filename: string
  url: string
  uploadedAt: string
}

export function usePageImages(page: string, section?: string) {
  const [images, setImages] = useState<PageImage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchImages = async () => {
      try {
        setLoading(true)
        const url = section 
          ? `/api/admin/page-images?page=${page}&section=${section}`
          : `/api/admin/page-images?page=${page}`
        
        const res = await fetch(url)
        if (res.ok) {
          const data = await res.json()
          setImages(data)
          setError(null)
        } else {
          setError("Failed to load images")
        }
      } catch (err) {
        setError("Failed to load images")
        console.error("Error fetching page images:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchImages()
  }, [page, section])

  return {
    images,
    loading,
    error,
    getImage: (sectionName: string) => images.find((img) => img.section === sectionName),
  }
}
