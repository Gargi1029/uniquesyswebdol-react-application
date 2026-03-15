'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Trash2, Edit2, X } from 'lucide-react'

interface Category {
  id: string
  name: string
  slug: string
  description: string
  image: string
  createdAt: string
  updatedAt: string
}

export function CategoriesManager() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Category | null>(null)
  const [message, setMessage] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
  })

  const [imageFile, setImageFile] = useState<File | null>(null)

  useEffect(() => {
    loadCategories()
  }, [])

  async function loadCategories() {
    try {
      setLoading(true)
      const res = await fetch('/api/categories')
      if (!res.ok) throw new Error('Failed to load categories')
      const data = await res.json()
      setCategories(Array.isArray(data) ? data : [])
    } catch (error) {
      setMessage(`Error loading categories: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    if (!formData.name) {
      setMessage('Category name is required')
      return
    }

    try {
      const url = editing ? `/api/admin/categories/${editing.id}` : '/api/admin/categories'
      const method = editing ? 'PUT' : 'POST'

      // Upload image if provided
      let imageUrl = editing?.image || formData.image
      if (imageFile) {
        const formDataImg = new FormData()
        formDataImg.append('file', imageFile)
        formDataImg.append('kind', 'image')
        const uploadRes = await fetch('/api/admin/media/upload', {
          method: 'POST',
          body: formDataImg,
        })
        if (uploadRes.ok) {
          const data = await uploadRes.json()
          imageUrl = data.variants?.desktop || data.webpUrl || data.originalUrl
        }
      }

      const payload = {
        name: formData.name,
        description: formData.description,
        image: imageUrl,
        slug: formData.name.toLowerCase().replace(/\s+/g, '-'),
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) throw new Error('Failed to save category')

      setMessage('Category saved successfully!')
      setEditing(null)
      setFormData({ name: '', description: '', image: '' })
      setImageFile(null)
      await loadCategories()
    } catch (error) {
      setMessage(`Error saving category: ${error}`)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this category? Products in it will not be deleted.')) return
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      setMessage('Category deleted!')
      await loadCategories()
    } catch (error) {
      setMessage(`Error: ${error}`)
    }
  }

  if (loading) return <div className="text-center py-8">Loading...</div>

  return (
    <div className="space-y-6">
      {message && (
        <Alert className="bg-white border-2 border-slate-300">
          <AlertDescription className="flex justify-between items-center">
            {message}
            <button onClick={() => setMessage('')} className="text-xs" aria-label="Close message">
              <X className="w-4 h-4" />
            </button>
          </AlertDescription>
        </Alert>
      )}

      {/* Form */}
      <Card className="bg-white border-2 border-slate-300">
        <CardHeader>
          <CardTitle>{editing ? 'Edit Category' : 'Add New Category'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Category Name (e.g., Waveguides)"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Category description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Category Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="block w-full text-sm"
            />
            {(formData.image || imageFile) && (
              <div className="text-sm text-gray-600 mt-2">
                {imageFile ? `Selected: ${imageFile.name}` : `Current: ${formData.image}`}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white">
              {editing ? 'Update Category' : 'Add Category'}
            </Button>
            {editing && (
              <Button
                onClick={() => {
                  setEditing(null)
                  setFormData({ name: '', description: '', image: '' })
                  setImageFile(null)
                }}
                variant="outline"
              >
                Cancel
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Categories List */}
      <Card className="bg-white border-2 border-slate-300">
        <CardHeader>
          <CardTitle>Categories ({categories.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {categories.map((category) => (
              <div key={category.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex-1">
                  <div className="font-medium">{category.name}</div>
                  <div className="text-sm text-gray-600">{category.description}</div>
                  {category.image && <div className="text-xs text-blue-600">Image: {category.image}</div>}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditing(category)
                      setFormData({
                        name: category.name,
                        description: category.description,
                        image: category.image,
                      })
                    }}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(category.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
