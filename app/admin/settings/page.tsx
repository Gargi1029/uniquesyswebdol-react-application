'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Settings, 
  Globe, 
  Bell, 
  Lock, 
  Mail,
  Palette,
  Database,
  Zap,
  Shield,
  Check
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [loadingSeo, setLoadingSeo] = useState(true);
  const [siteConfig, setSiteConfig] = useState<any>(null);
  const [seoSettings, setSeoSettings] = useState({
    metaTitle: '',
    metaDescription: '',
    keywords: '',
  });

  useEffect(() => {
    const loadSeo = async () => {
      try {
        const response = await fetch('/api/admin/site-config');
        if (!response.ok) return;
        const config = await response.json();
        setSiteConfig(config);
        setSeoSettings({
          metaTitle: config?.seo?.metaTitle || '',
          metaDescription: config?.seo?.metaDescription || '',
          keywords: Array.isArray(config?.seo?.keywords) ? config.seo.keywords.join(', ') : '',
        });
      } catch (error) {
        console.error('Failed to load SEO settings', error);
      } finally {
        setLoadingSeo(false);
      }
    };

    loadSeo();
  }, []);

  const handleSave = async () => {
    if (!siteConfig) return;

    try {
      const payload = {
        ...siteConfig,
        seo: {
          ...siteConfig.seo,
          metaTitle: seoSettings.metaTitle,
          metaDescription: seoSettings.metaDescription,
          keywords: seoSettings.keywords
            .split(',')
            .map((keyword) => keyword.trim())
            .filter(Boolean),
        },
      };

      const response = await fetch('/api/admin/site-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to save settings');
      }

      const updated = await response.json();
      setSiteConfig(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Failed to save settings', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">
            Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Configure site settings and preferences
          </p>
        </div>
        <Button onClick={handleSave} size="sm" className="h-9 gap-2 bg-black text-white hover:bg-gray-800">
          <Check className="h-4 w-4" />
          Save Changes
        </Button>
      </div>

      {/* Success Alert */}
      {saved && (
        <Alert style={{ 
          background: 'var(--admin-success-light)', 
          borderColor: 'var(--admin-success)',
          color: 'var(--admin-success-dark)'
        }}>
          <Check className="h-4 w-4" />
          <AlertDescription>
            Settings saved successfully!
          </AlertDescription>
        </Alert>
      )}

      {/* Settings Tabs */}
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-6 bg-muted/20 p-1">
          <TabsTrigger value="general" className="gap-2">
            <Globe className="h-4 w-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="appearance" className="gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="email" className="gap-2">
            <Mail className="h-4 w-4" />
            Email
          </TabsTrigger>
          <TabsTrigger value="advanced" className="gap-2">
            <Zap className="h-4 w-4" />
            Advanced
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Site Information</CardTitle>
              <CardDescription>
                Basic information about your website
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="site-name">Site Name</Label>
                  <Input id="site-name" placeholder="Unique Broadband Systems" defaultValue="Unique Broadband Systems" className="h-9 text-sm" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="site-url">Site URL</Label>
                  <Input id="site-url" placeholder="https://example.com" defaultValue="https://uniquebroadband.com" className="h-9 text-sm" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="site-description">Site Description</Label>
                <Textarea 
                  id="site-description" 
                  placeholder="Brief description of your site" 
                  rows={3}
                  defaultValue="Leading provider of networking and broadband solutions"
                  className="text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-email">Contact Email</Label>
                <Input id="contact-email" type="email" placeholder="contact@example.com" defaultValue="info@uniquebroadband.com" className="h-9 text-sm" />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">SEO Settings</CardTitle>
              <CardDescription>
                Control website-level metadata used for search engines and social sharing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="seo-title">Meta Title</Label>
                <Input
                  id="seo-title"
                  value={seoSettings.metaTitle}
                  onChange={(event) =>
                    setSeoSettings((previous) => ({ ...previous, metaTitle: event.target.value }))
                  }
                  placeholder="Website meta title"
                  disabled={loadingSeo}
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="seo-description">Meta Description</Label>
                <Textarea
                  id="seo-description"
                  rows={3}
                  value={seoSettings.metaDescription}
                  onChange={(event) =>
                    setSeoSettings((previous) => ({ ...previous, metaDescription: event.target.value }))
                  }
                  placeholder="Website meta description"
                  disabled={loadingSeo}
                  className="text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="seo-keywords">Keywords (comma-separated)</Label>
                <Input
                  id="seo-keywords"
                  value={seoSettings.keywords}
                  onChange={(event) =>
                    setSeoSettings((previous) => ({ ...previous, keywords: event.target.value }))
                  }
                  placeholder="rf components, waveguides, microwave"
                  disabled={loadingSeo}
                  className="h-9 text-sm"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Business Settings</CardTitle>
              <CardDescription>
                Configure business-related settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="company-name">Company Name</Label>
                  <Input id="company-name" defaultValue="Unique Broadband Systems" className="h-9 text-sm" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" type="tel" placeholder="+1 (555) 123-4567" className="h-9 text-sm" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Business Address</Label>
                <Textarea id="address" rows={3} placeholder="Enter your business address" className="text-sm" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="appearance" className="space-y-6">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Theme Settings</CardTitle>
              <CardDescription>
                Customize the look and feel of your website
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Dark Mode</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Allow users to switch to dark mode
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Show 3D Models</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Display 3D product models on product pages
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="space-y-2">
                <Label htmlFor="primary-color">Primary Color</Label>
                <div className="flex gap-2">
                  <Input id="primary-color" type="color" defaultValue="#1A73E8" className="w-20 h-10" />
                  <Input defaultValue="#1A73E8" className="flex-1 h-9 text-sm" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Layout Settings</CardTitle>
              <CardDescription>
                Configure page layout options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Sticky Header</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Keep navigation header fixed on scroll
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Show Breadcrumbs</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Display navigation breadcrumbs
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Settings */}
        <TabsContent value="notifications" className="space-y-6">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Email Notifications</CardTitle>
              <CardDescription>
                Configure email notification preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>New Orders</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Receive email when new orders are placed
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Low Stock Alerts</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Get notified when inventory is low
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Contact Form Submissions</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Email when contact forms are submitted
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">System Notifications</CardTitle>
              <CardDescription>
                Manage system and admin notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>System Updates</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Notify about system updates and maintenance
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Security Alerts</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Important security notifications
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-6">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Authentication</CardTitle>
              <CardDescription>
                Manage authentication and security settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">Current Password</Label>
                <Input id="current-password" type="password" className="h-9 text-sm" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input id="new-password" type="password" className="h-9 text-sm" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <Input id="confirm-password" type="password" className="h-9 text-sm" />
              </div>
              <Button size="sm" className="h-9 bg-black text-white hover:bg-gray-800">
                Update Password
              </Button>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Security Options</CardTitle>
              <CardDescription>
                Additional security features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Two-Factor Authentication</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Add an extra layer of security
                  </p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Session Timeout</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Auto logout after 30 minutes of inactivity
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Settings */}
        <TabsContent value="email" className="space-y-6">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">SMTP Configuration</CardTitle>
              <CardDescription>
                Configure email server settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="smtp-host">SMTP Host</Label>
                <Input id="smtp-host" placeholder="smtp.gmail.com" className="h-9 text-sm" />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="smtp-port">SMTP Port</Label>
                  <Input id="smtp-port" placeholder="587" className="h-9 text-sm" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtp-encryption">Encryption</Label>
                  <Input id="smtp-encryption" placeholder="TLS" className="h-9 text-sm" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp-username">Username</Label>
                <Input id="smtp-username" type="email" placeholder="your-email@example.com" className="h-9 text-sm" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp-password">Password</Label>
                <Input id="smtp-password" type="password" className="h-9 text-sm" />
              </div>
              <Button size="sm" className="h-9 bg-black text-white hover:bg-gray-800">
                Test Connection
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced Settings */}
        <TabsContent value="advanced" className="space-y-6">
          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Performance</CardTitle>
              <CardDescription>
                Optimize site performance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Caching</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Cache static content for faster loading
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Image Optimization</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Automatically optimize images
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Lazy Loading</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Load images and content on demand
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Database</CardTitle>
              <CardDescription>
                Database maintenance and optimization
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Automatic Backups</Label>
                  <p className="text-sm" style={{ color: 'var(--admin-gray-500)' }}>
                    Daily automated database backups
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="h-9">
                  <Database className="h-4 w-4 mr-2" />
                  Backup Now
                </Button>
                <Button variant="outline" size="sm" className="h-9">
                  <Zap className="h-4 w-4 mr-2" />
                  Optimize Database
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
