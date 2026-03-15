"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Save, Plus, Trash2, Eye, Code, Award, Globe, Users, Zap, Image } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface HeroSection {
  badge: string
  title: string
  highlightedText: string
  description: string
  ctaPrimary: { text: string; link: string }
  ctaSecondary: { text: string; link: string }
  backgroundImage: string
  tags: string[]
}

interface AboutHighlight {
  icon: string
  label: string
  value: string
}

interface AboutSection {
  title: string
  description: string
  highlights: AboutHighlight[]
}

interface ClientLogo {
  name: string
  logo: string
  url: string
}

interface Industry {
  icon: string
  name: string
  description: string
}

interface IndustriesSection {
  title: string
  description: string
  items: Industry[]
}

interface HomePageData {
  hero: HeroSection
  aboutSection: AboutSection
  clientLogos: ClientLogo[]
  industries: IndustriesSection
}

const initialHomePageData: HomePageData = {
  hero: {
    badge: "Canadian Made Since 1990",
    title: "Advanced Broadband Solutions by",
    highlightedText: "UBS",
    description: "",
    ctaPrimary: { text: "View Products", link: "/products" },
    ctaSecondary: { text: "Download Catalog", link: "/downloads" },
    backgroundImage: "/industrial-rf-equipment-manufacturing-facility.jpg",
    tags: []
  },
  aboutSection: {
    title: "Industry Leader Since 1990",
    description: "",
    highlights: [
      { icon: "Award", label: "Years Experience", value: "35+" },
      { icon: "Globe", label: "Countries Served", value: "50+" },
      { icon: "Users", label: "Expert Engineers", value: "100+" },
      { icon: "Zap", label: "Products Delivered", value: "10K+" }
    ]
  },
  clientLogos: [],
  industries: {
    title: "Industries We Serve",
    description: "Trusted by leading organizations across multiple sectors",
    items: []
  }
}

export default function HomePageEditor() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [data, setData] = useState<HomePageData>(initialHomePageData)

  const loadData = useCallback(async () => {
    try {
      const response = await fetch('/data/site-config.json')
      const config = await response.json()
      
      if (config.homepage) {
        setData({
          hero: config.homepage.hero || initialHomePageData.hero,
          aboutSection: config.homepage.aboutSection || initialHomePageData.aboutSection,
          clientLogos: config.homepage.clientLogos || [],
          industries: config.homepage.industries || initialHomePageData.industries
        })
      }
    } catch (error) {
      console.error('Failed to load data:', error)
      toast({
        title: "Error",
        description: "Failed to load home page data",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadData()
  }, [loadData])

  const saveData = async () => {
    setSaving(true)
    try {
      const response = await fetch('/api/admin/update-homepage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Home page updated successfully"
        })
      } else {
        throw new Error('Failed to save')
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save home page data",
        variant: "destructive"
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 bg-white min-h-screen p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Home Page Editor</h1>
          <p className="text-gray-600 mt-1">Customize your home page content and styling</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </Button>
          <Button 
            size="sm" 
            onClick={saveData}
            disabled={saving}
            className="bg-black hover:bg-gray-800 text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Content Tabs */}
      <Tabs defaultValue="hero" className="space-y-4">
        <TabsList className="bg-white border border-gray-200">
          <TabsTrigger value="hero">Hero Section</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="css">Custom CSS</TabsTrigger>
          <TabsTrigger value="html">Custom HTML</TabsTrigger>
        </TabsList>

        {/* Hero Section Tab */}
        <TabsContent value="hero" className="space-y-4">
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle>Hero Section</CardTitle>
              <CardDescription>Main banner content at the top of your home page</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    value={data.hero.title}
                    onChange={(e) => setData({
                      ...data,
                      hero: { ...data.hero, title: e.target.value }
                    })}
                    placeholder="Main heading"
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Subtitle</Label>
                  <Input
                    value={data.hero.subtitle}
                    onChange={(e) => setData({
                      ...data,
                      hero: { ...data.hero, subtitle: e.target.value }
                    })}
                    placeholder="Subheading"
                    className="bg-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={data.hero.description}
                  onChange={(e) => setData({
                    ...data,
                    hero: { ...data.hero, description: e.target.value }
                  })}
                  placeholder="Hero description"
                  rows={4}
                  className="bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>CTA Button Text</Label>
                  <Input
                    value={data.hero.ctaText}
                    onChange={(e) => setData({
                      ...data,
                      hero: { ...data.hero, ctaText: e.target.value }
                    })}
                    placeholder="Get Started"
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label>CTA Button Link</Label>
                  <Input
                    value={data.hero.ctaLink}
                    onChange={(e) => setData({
                      ...data,
                      hero: { ...data.hero, ctaLink: e.target.value }
                    })}
                    placeholder="/products"
                    className="bg-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Background Image URL</Label>
                <Input
                  value={data.hero.backgroundImage}
                  onChange={(e) => setData({
                    ...data,
                    hero: { ...data.hero, backgroundImage: e.target.value }
                  })}
                  placeholder="/images/hero-bg.jpg"
                  className="bg-white"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Features Tab */}
        <TabsContent value="features" className="space-y-4">
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Features Section</CardTitle>
                  <CardDescription>Highlight your key features and benefits</CardDescription>
                </div>
                <Button size="sm" onClick={addFeature} className="bg-black hover:bg-gray-800 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Feature
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.features.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p>No features added yet. Click "Add Feature" to get started.</p>
                </div>
              ) : (
                data.features.map((feature, index) => (
                  <Card key={feature.id} className="bg-gray-50 border border-gray-200">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <div className="flex-1 space-y-3">
                          <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-2">
                              <Label className="text-sm">Icon Emoji</Label>
                              <Input
                                value={feature.icon}
                                onChange={(e) => updateFeature(feature.id, 'icon', e.target.value)}
                                placeholder="📦"
                                className="bg-white"
                              />
                            </div>
                            <div className="col-span-2 space-y-2">
                              <Label className="text-sm">Title</Label>
                              <Input
                                value={feature.title}
                                onChange={(e) => updateFeature(feature.id, 'title', e.target.value)}
                                placeholder="Feature title"
                                className="bg-white"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-sm">Description</Label>
                            <Textarea
                              value={feature.description}
                              onChange={(e) => updateFeature(feature.id, 'description', e.target.value)}
                              placeholder="Feature description"
                              rows={2}
                              className="bg-white"
                            />
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFeature(feature.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Custom CSS Tab */}
        <TabsContent value="css" className="space-y-4">
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5" />
                <div>
                  <CardTitle>Custom CSS</CardTitle>
                  <CardDescription>Add custom styles to your home page</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea
                value={data.customCSS}
                onChange={(e) => setData({ ...data, customCSS: e.target.value })}
                placeholder=".hero-section { background-color: #f5f5f5; }"
                rows={15}
                className="font-mono text-sm bg-gray-50"
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Custom HTML Tab */}
        <TabsContent value="html" className="space-y-4">
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5" />
                <div>
                  <CardTitle>Custom HTML</CardTitle>
                  <CardDescription>Add custom HTML sections to your home page</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea
                value={data.customHTML}
                onChange={(e) => setData({ ...data, customHTML: e.target.value })}
                placeholder="<div class='custom-section'>...</div>"
                rows={15}
                className="font-mono text-sm bg-gray-50"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
