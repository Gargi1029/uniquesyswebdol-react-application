'use client'

import { useCallback, useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Plus, Trash2, Save, AlertCircle, CheckCircle } from 'lucide-react'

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

const AVAILABLE_PAGES = [
  { value: 'home', label: 'Home' },
  { value: 'about', label: 'About Us' },
  { value: 'services', label: 'Services' },
  { value: 'contact', label: 'Contact' },
]

export function PageContentManager() {
  const [selectedPage, setSelectedPage] = useState('home')
  const [pageData, setPageData] = useState<PageContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [editingSection, setEditingSection] = useState<string | null>(null)

  const loadPage = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/pages?slug=${selectedPage}`)
      if (response.ok) {
        const data = await response.json()
        setPageData(data)
      }
    } catch (error) {
      console.error('Error loading page:', error)
      setMessage({ type: 'error', text: 'Failed to load page content' })
    } finally {
      setLoading(false)
    }
  }, [selectedPage])

  useEffect(() => {
    loadPage()
  }, [loadPage])

  async function handleSavePage() {
    if (!pageData) return

    setSaving(true)
    try {
      const response = await fetch('/api/admin/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: pageData.slug,
          title: pageData.title,
          subtitle: pageData.subtitle,
          description: pageData.description,
          sections: pageData.sections,
          heroImage: pageData.heroImage,
          metaDescription: pageData.metaDescription,
        }),
      })

      if (response.ok) {
        const updated = await response.json()
        setPageData(updated)
        setMessage({ type: 'success', text: 'Page content saved successfully!' })
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: 'error', text: 'Failed to save page content' })
      }
    } catch (error) {
      console.error('Error saving page:', error)
      setMessage({ type: 'error', text: 'Error saving page content' })
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteSection(sectionId: string) {
    if (!pageData) return

    try {
      const response = await fetch('/api/admin/pages', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: pageData.slug, sectionId }),
      })

      if (response.ok) {
        const updated = await response.json()
        setPageData(updated)
        setMessage({ type: 'success', text: 'Section deleted successfully' })
      }
    } catch (error) {
      console.error('Error deleting section:', error)
      setMessage({ type: 'error', text: 'Failed to delete section' })
    }
  }

  function handleAddSection() {
    if (!pageData) return

    const newSection: PageSection = {
      id: `section-${Date.now()}`,
      title: 'New Section',
      content: '',
      order: pageData.sections.length + 1,
    }

    setPageData({
      ...pageData,
      sections: [...pageData.sections, newSection],
    })
    setEditingSection(newSection.id)
  }

  function handleUpdateSection(sectionId: string, updates: Partial<PageSection>) {
    if (!pageData) return

    setPageData({
      ...pageData,
      sections: pageData.sections.map((s) => (s.id === sectionId ? { ...s, ...updates } : s)),
    })
  }

  if (loading) {
    return <div className="text-center text-slate-600">Loading page content...</div>
  }

  if (!pageData) {
    return <div className="text-center text-slate-600">Page not found</div>
  }

  return (
    <div className="space-y-6">
      {/* Page Selector */}
      <Card className="border-2 border-slate-300 shadow-sm bg-white">
        <CardHeader>
          <CardTitle>Select Page to Edit</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedPage} onValueChange={setSelectedPage}>
            <SelectTrigger className="w-full md:w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {AVAILABLE_PAGES.map((page) => (
                <SelectItem key={page.value} value={page.value}>
                  {page.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Message Alert */}
      {message && (
        <Alert className={message.type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}>
          <div className="flex items-center gap-2">
            {message.type === 'success' ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" />
            )}
            <AlertDescription className={message.type === 'success' ? 'text-green-700' : 'text-red-700'}>
              {message.text}
            </AlertDescription>
          </div>
        </Alert>
      )}

      {/* Page Header */}
      <Card className="border-2 border-slate-300 shadow-sm bg-white">
        <CardHeader>
          <CardTitle>Page Header</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Page Title *</label>
            <Input
              value={pageData.title}
              onChange={(e) => setPageData({ ...pageData, title: e.target.value })}
              className="border-slate-300"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Subtitle</label>
            <Input
              value={pageData.subtitle}
              onChange={(e) => setPageData({ ...pageData, subtitle: e.target.value })}
              className="border-slate-300"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Description</label>
            <Textarea
              value={pageData.description}
              onChange={(e) => setPageData({ ...pageData, description: e.target.value })}
              rows={3}
              className="border-slate-300"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Hero Image URL</label>
            <Input
              value={pageData.heroImage || ''}
              onChange={(e) => setPageData({ ...pageData, heroImage: e.target.value })}
              placeholder="/path/to/image.jpg"
              className="border-slate-300"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Meta Description (SEO)</label>
            <Textarea
              value={pageData.metaDescription}
              onChange={(e) => setPageData({ ...pageData, metaDescription: e.target.value })}
              rows={2}
              className="border-slate-300"
            />
          </div>
        </CardContent>
      </Card>

      {/* Page Sections */}
      <Card className="border-2 border-slate-300 shadow-sm bg-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Page Sections</CardTitle>
          <Button onClick={handleAddSection} size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Add Section
          </Button>
        </CardHeader>
        <CardContent>
          {pageData.sections.length === 0 ? (
            <p className="text-slate-600 text-center py-8">No sections yet. Add one to get started!</p>
          ) : (
            <div className="space-y-4">
              {pageData.sections.map((section) => (
                <Card key={section.id} className="border border-slate-300 bg-slate-50">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-slate-900 mb-1">Section Title</label>
                        <Input
                          value={section.title}
                          onChange={(e) =>
                            handleUpdateSection(section.id, { title: e.target.value })
                          }
                          className="border-slate-300"
                        />
                      </div>
                      <Button
                        onClick={() => handleDeleteSection(section.id)}
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-900 mb-1">Content</label>
                      <Textarea
                        value={section.content}
                        onChange={(e) => handleUpdateSection(section.id, { content: e.target.value })}
                        rows={4}
                        className="border-slate-300"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-900 mb-1">Section Image URL (optional)</label>
                      <Input
                        value={section.imageUrl || ''}
                        onChange={(e) => handleUpdateSection(section.id, { imageUrl: e.target.value })}
                        placeholder="/path/to/section-image.jpg"
                        className="border-slate-300"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={loadPage}>
          Cancel
        </Button>
        <Button onClick={handleSavePage} disabled={saving} className="gap-2 bg-blue-600 hover:bg-blue-700">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save All Changes'}
        </Button>
      </div>

      {/* Last Updated Info */}
      {pageData.updatedAt && (
        <div className="text-xs text-slate-500 text-center">
          Last updated: {new Date(pageData.updatedAt).toLocaleString()} by {pageData.updatedBy}
        </div>
      )}
    </div>
  )
}
