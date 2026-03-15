"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Save, Plus, Trash2, Eye, Sparkles, Building2, Briefcase, Image as ImageIcon } from "lucide-react"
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
    highlights: []
  },
  clientLogos: [],
  industries: {
    title: "Industries We Serve",
    description: "",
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
      const response = await fetch('/api/admin/site-config')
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
          <p className="text-sm text-muted-foreground mt-1">Manage all sections of your homepage</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-9">
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </Button>
          <Button 
            size="sm" 
            onClick={saveData}
            disabled={saving}
            className="h-9 bg-black hover:bg-gray-800 text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Content Tabs */}
      <Tabs defaultValue="hero" className="space-y-4">
        <TabsList className="bg-muted/20 p-1">
          <TabsTrigger value="hero" className="data-[state=active]:bg-white">
            <Sparkles className="w-4 h-4 mr-2" />
            Hero
          </TabsTrigger>
          <TabsTrigger value="about" className="data-[state=active]:bg-white">
            <Building2 className="w-4 h-4 mr-2" />
            About
          </TabsTrigger>
          <TabsTrigger value="clients" className="data-[state=active]:bg-white">
            <ImageIcon className="w-4 h-4 mr-2" />
            Client Logos
          </TabsTrigger>
          <TabsTrigger value="industries" className="data-[state=active]:bg-white">
            <Briefcase className="w-4 h-4 mr-2" />
            Industries
          </TabsTrigger>
        </TabsList>

        {/* Hero Section Tab */}
        <TabsContent value="hero" className="space-y-4">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle>Hero Section</CardTitle>
              <CardDescription>Main banner at the top of homepage</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Badge Text</Label>
                <Input
                  value={data.hero.badge}
                  onChange={(e) => setData({
                    ...data,
                    hero: { ...data.hero, badge: e.target.value }
                  })}
                  placeholder="Canadian Made Since 1990"
                  className="bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    value={data.hero.title}
                    onChange={(e) => setData({
                      ...data,
                      hero: { ...data.hero, title: e.target.value }
                    })}
                    placeholder="Advanced Broadband Solutions by"
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Highlighted Text (after title)</Label>
                  <Input
                    value={data.hero.highlightedText}
                    onChange={(e) => setData({
                      ...data,
                      hero: { ...data.hero, highlightedText: e.target.value }
                    })}
                    placeholder="UBS"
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
                  placeholder="Main description text"
                  rows={3}
                  className="bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Primary Button Text</Label>
                  <Input
                    value={data.hero.ctaPrimary.text}
                    onChange={(e) => setData({
                      ...data,
                      hero: { ...data.hero, ctaPrimary: { ...data.hero.ctaPrimary, text: e.target.value } }
                    })}
                    placeholder="View Products"
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Primary Button Link</Label>
                  <Input
                    value={data.hero.ctaPrimary.link}
                    onChange={(e) => setData({
                      ...data,
                      hero: { ...data.hero, ctaPrimary: { ...data.hero.ctaPrimary, link: e.target.value } }
                    })}
                    placeholder="/products"
                    className="bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Secondary Button Text</Label>
                  <Input
                    value={data.hero.ctaSecondary.text}
                    onChange={(e) => setData({
                      ...data,
                      hero: { ...data.hero, ctaSecondary: { ...data.hero.ctaSecondary, text: e.target.value } }
                    })}
                    placeholder="Download Catalog"
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Secondary Button Link</Label>
                  <Input
                    value={data.hero.ctaSecondary.link}
                    onChange={(e) => setData({
                      ...data,
                      hero: { ...data.hero, ctaSecondary: { ...data.hero.ctaSecondary, link: e.target.value } }
                    })}
                    placeholder="/downloads"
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
                  placeholder="/industrial-rf-equipment-manufacturing-facility.jpg"
                  className="bg-white"
                />
              </div>

              <div className="space-y-2">
                <Label>Tags (comma-separated)</Label>
                <Input
                  value={data.hero.tags?.join(', ') || ''}
                  onChange={(e) => setData({
                    ...data,
                    hero: { ...data.hero, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) }
                  })}
                  placeholder="Amplifiers, Modulators, Transmitters, GPS, Waveguides"
                  className="bg-white"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* About Section Tab */}
        <TabsContent value="about" className="space-y-4">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle>About Section</CardTitle>
              <CardDescription>Company overview with stats</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={data.aboutSection.title}
                  onChange={(e) => setData({
                    ...data,
                    aboutSection: { ...data.aboutSection, title: e.target.value }
                  })}
                  placeholder="Industry Leader Since 1990"
                  className="bg-white"
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={data.aboutSection.description}
                  onChange={(e) => setData({
                    ...data,
                    aboutSection: { ...data.aboutSection, description: e.target.value }
                  })}
                  placeholder="About section description"
                  rows={4}
                  className="bg-white"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Stats/Highlights</Label>
                  <Button 
                    size="sm" 
                    onClick={() => setData({
                      ...data,
                      aboutSection: {
                        ...data.aboutSection,
                        highlights: [
                          ...data.aboutSection.highlights,
                          { icon: "Award", label: "New Stat", value: "0" }
                        ]
                      }
                    })}
                    className="bg-black hover:bg-gray-800 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Stat
                  </Button>
                </div>

                {data.aboutSection.highlights.map((highlight, index) => (
                  <Card key={index} className="border border-border/60 bg-muted/20 shadow-none">
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-1 grid grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Icon Name</Label>
                            <Input
                              value={highlight.icon}
                              onChange={(e) => {
                                const newHighlights = [...data.aboutSection.highlights]
                                newHighlights[index].icon = e.target.value
                                setData({
                                  ...data,
                                  aboutSection: { ...data.aboutSection, highlights: newHighlights }
                                })
                              }}
                              placeholder="Award"
                              className="bg-white text-sm"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Label</Label>
                            <Input
                              value={highlight.label}
                              onChange={(e) => {
                                const newHighlights = [...data.aboutSection.highlights]
                                newHighlights[index].label = e.target.value
                                setData({
                                  ...data,
                                  aboutSection: { ...data.aboutSection, highlights: newHighlights }
                                })
                              }}
                              placeholder="Years Experience"
                              className="bg-white text-sm"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Value</Label>
                            <Input
                              value={highlight.value}
                              onChange={(e) => {
                                const newHighlights = [...data.aboutSection.highlights]
                                newHighlights[index].value = e.target.value
                                setData({
                                  ...data,
                                  aboutSection: { ...data.aboutSection, highlights: newHighlights }
                                })
                              }}
                              placeholder="35+"
                              className="bg-white text-sm"
                            />
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setData({
                            ...data,
                            aboutSection: {
                              ...data.aboutSection,
                              highlights: data.aboutSection.highlights.filter((_, i) => i !== index)
                            }
                          })}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Client Logos Tab */}
        <TabsContent value="clients" className="space-y-4">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Client Logos</CardTitle>
                  <CardDescription>Trusted clients and partners</CardDescription>
                </div>
                <Button 
                  size="sm" 
                  onClick={() => setData({
                    ...data,
                    clientLogos: [
                      ...data.clientLogos,
                      { name: "", logo: "", url: "" }
                    ]
                  })}
                  className="bg-black hover:bg-gray-800 text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Client
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.clientLogos.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p>No client logos added yet</p>
                </div>
              ) : (
                data.clientLogos.map((client, index) => (
                  <Card key={index} className="border border-border/60 bg-muted/20 shadow-none">
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-1 grid grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Client Name</Label>
                            <Input
                              value={client.name}
                              onChange={(e) => {
                                const newLogos = [...data.clientLogos]
                                newLogos[index].name = e.target.value
                                setData({ ...data, clientLogos: newLogos })
                              }}
                              placeholder="Company Name"
                              className="bg-white text-sm"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Logo Path</Label>
                            <Input
                              value={client.logo}
                              onChange={(e) => {
                                const newLogos = [...data.clientLogos]
                                newLogos[index].logo = e.target.value
                                setData({ ...data, clientLogos: newLogos })
                              }}
                              placeholder="/logos/company.svg"
                              className="bg-white text-sm"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">URL (optional)</Label>
                            <Input
                              value={client.url}
                              onChange={(e) => {
                                const newLogos = [...data.clientLogos]
                                newLogos[index].url = e.target.value
                                setData({ ...data, clientLogos: newLogos })
                              }}
                              placeholder="https://example.com"
                              className="bg-white text-sm"
                            />
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setData({
                            ...data,
                            clientLogos: data.clientLogos.filter((_, i) => i !== index)
                          })}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8"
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

        {/* Industries Tab */}
        <TabsContent value="industries" className="space-y-4">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle>Industries Section</CardTitle>
              <CardDescription>Industries you serve</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Section Title</Label>
                <Input
                  value={data.industries.title}
                  onChange={(e) => setData({
                    ...data,
                    industries: { ...data.industries, title: e.target.value }
                  })}
                  placeholder="Industries We Serve"
                  className="bg-white"
                />
              </div>

              <div className="space-y-2">
                <Label>Section Description</Label>
                <Input
                  value={data.industries.description}
                  onChange={(e) => setData({
                    ...data,
                    industries: { ...data.industries, description: e.target.value }
                  })}
                  placeholder="Trusted by leading organizations"
                  className="bg-white"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Industry Items</Label>
                  <Button 
                    size="sm" 
                    onClick={() => setData({
                      ...data,
                      industries: {
                        ...data.industries,
                        items: [
                          ...data.industries.items,
                          { icon: "", name: "", description: "" }
                        ]
                      }
                    })}
                    className="bg-black hover:bg-gray-800 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Industry
                  </Button>
                </div>

                {data.industries.items.map((industry, index) => (
                  <Card key={index} className="border border-border/60 bg-muted/20 shadow-none">
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-1 space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <Label className="text-xs">Icon Name</Label>
                              <Input
                                value={industry.icon}
                                onChange={(e) => {
                                  const newItems = [...data.industries.items]
                                  newItems[index].icon = e.target.value
                                  setData({
                                    ...data,
                                    industries: { ...data.industries, items: newItems }
                                  })
                                }}
                                placeholder="cell_tower"
                                className="bg-white text-sm"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Industry Name</Label>
                              <Input
                                value={industry.name}
                                onChange={(e) => {
                                  const newItems = [...data.industries.items]
                                  newItems[index].name = e.target.value
                                  setData({
                                    ...data,
                                    industries: { ...data.industries, items: newItems }
                                  })
                                }}
                                placeholder="Broadcast"
                                className="bg-white text-sm"
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Description</Label>
                            <Input
                              value={industry.description}
                              onChange={(e) => {
                                const newItems = [...data.industries.items]
                                newItems[index].description = e.target.value
                                setData({
                                  ...data,
                                  industries: { ...data.industries, items: newItems }
                                })
                              }}
                              placeholder="TV and radio transmission systems"
                              className="bg-white text-sm"
                            />
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setData({
                            ...data,
                            industries: {
                              ...data.industries,
                              items: data.industries.items.filter((_, i) => i !== index)
                            }
                          })}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
