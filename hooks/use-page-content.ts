import { useEffect, useState } from 'react'

interface PageSection {
  id: string
  title: string
  content: string
  imageUrl?: string
  order: number
}

interface PageContent {
  id: string
  slug: string
  title: string
  subtitle: string
  description: string
  sections: PageSection[]
  heroImage?: string
  metaDescription: string
  updatedAt: string
  updatedBy: string
}

export function usePageContent(slug: string) {
  const [data, setData] = useState<PageContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchPageContent() {
      try {
        setLoading(true)
        setError(null)
        
        // Try to fetch from API
        const response = await fetch(`/api/admin/pages?slug=${slug}`, {
          cache: 'revalidate',
        })
        
        if (!response.ok) {
          throw new Error('Failed to fetch page content')
        }
        
        const pageData = await response.json()
        setData(pageData)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
        // Return null for error handling
        setData(null)
      } finally {
        setLoading(false)
      }
    }

    fetchPageContent()
  }, [slug])

  return { data, loading, error }
}
