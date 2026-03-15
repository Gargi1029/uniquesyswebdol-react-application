import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Home, 
  LayoutDashboard, 
  Package, 
  Database, 
  Layers,
  BookOpen,
  Settings,
  Keyboard,
  HelpCircle
} from 'lucide-react';

export default function AdminGuidePage() {
  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-4xl font-bold mb-2">Admin Panel Documentation</h1>
        <p className="text-muted-foreground text-lg">
          Complete guide to navigating and using all features effectively
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="tasks">Common Tasks</TabsTrigger>
          <TabsTrigger value="shortcuts">Shortcuts</TabsTrigger>
          <TabsTrigger value="help">Help</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Home className="h-5 w-5" />
                Quick Start
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Accessing the Admin Panel</h3>
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                  <li>Navigate to <code className="bg-muted px-1 py-0.5 rounded">/admin</code> to see the home page</li>
                  <li>Use the sidebar navigation to access different sections</li>
                  <li>Breadcrumbs at the top show your current location</li>
                </ol>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Navigation Structure</h3>
                <div className="grid gap-3">
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <LayoutDashboard className="h-4 w-4 text-primary" />
                      <span className="font-medium">Dashboards</span>
                      <Badge variant="secondary">2 views</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground ml-6">
                      Analytics and metrics with list/thumbnail toggle
                    </p>
                  </div>

                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Package className="h-4 w-4 text-primary" />
                      <span className="font-medium">Inventory</span>
                    </div>
                    <p className="text-xs text-muted-foreground ml-6">
                      Product inventory with search, filters, and export
                    </p>
                  </div>

                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Database className="h-4 w-4 text-primary" />
                      <span className="font-medium">Data Management</span>
                      <Badge variant="secondary">Enhanced</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground ml-6">
                      Edit products, categories, and content
                    </p>
                  </div>

                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Layers className="h-4 w-4 text-primary" />
                      <span className="font-medium">Assets</span>
                    </div>
                    <p className="text-xs text-muted-foreground ml-6">
                      Downloads, 3D models, and SKU assets
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Features Tab */}
        <TabsContent value="features" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Key Features</CardTitle>
              <CardDescription>Powerful tools to manage your website</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span className="text-lg">📋</span>
                  List/Thumbnail View Toggle
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Switch between table and grid views for better visualization:
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground ml-6">
                  <li className="flex items-start gap-2">
                    <span className="font-mono bg-muted px-1 rounded">≡</span>
                    <span><strong>List View</strong>: Table format with detailed information</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-mono bg-muted px-1 rounded">⊞</span>
                    <span><strong>Thumbnail View</strong>: Visual grid with product images</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span className="text-lg">📦</span>
                  Inventory Management
                </h3>
                <ul className="space-y-1 text-sm text-muted-foreground ml-6 list-disc">
                  <li>View all products in list or thumbnail format</li>
                  <li>Search by product name or SKU</li>
                  <li>Filter by category, stock status, price range</li>
                  <li>Export inventory to CSV</li>
                  <li>Edit products directly from cards</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span className="text-lg">♿</span>
                  WCAG 2.2 Level AA Accessibility
                </h3>
                <div className="grid sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span className="font-mono bg-green-100 text-green-800 px-1.5 py-0.5 rounded">✓</span>
                    Full keyboard navigation
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono bg-green-100 text-green-800 px-1.5 py-0.5 rounded">✓</span>
                    Screen reader support
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono bg-green-100 text-green-800 px-1.5 py-0.5 rounded">✓</span>
                    High contrast mode
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono bg-green-100 text-green-800 px-1.5 py-0.5 rounded">✓</span>
                    Reduced motion
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Common Tasks Tab */}
        <TabsContent value="tasks" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Common Tasks</CardTitle>
              <CardDescription>Step-by-step guides for frequent operations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border-l-4 border-primary pl-4">
                <h3 className="font-semibold mb-2">Adding a New Product</h3>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Go to <strong>Data Management V2</strong></li>
                  <li>Click "Add Product"</li>
                  <li>Fill in required fields (SKU, Name, Category, Price)</li>
                  <li>Add images and 3D model (optional)</li>
                  <li>Click "Save"</li>
                </ol>
              </div>

              <div className="border-l-4 border-primary pl-4">
                <h3 className="font-semibold mb-2">Updating Inventory</h3>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Go to <strong>Inventory</strong></li>
                  <li>Find the product (use search/filters)</li>
                  <li>Click the product card</li>
                  <li>Update stock quantity</li>
                  <li>Save changes</li>
                </ol>
              </div>

              <div className="border-l-4 border-primary pl-4">
                <h3 className="font-semibold mb-2">Exporting Data</h3>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Navigate to relevant page (Inventory, Products)</li>
                  <li>Click "Export" button</li>
                  <li>Choose format (CSV or JSON)</li>
                  <li>Download file</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Keyboard Shortcuts Tab */}
        <TabsContent value="shortcuts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Keyboard className="h-5 w-5" />
                Keyboard Shortcuts
              </CardTitle>
              <CardDescription>Speed up your workflow</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { keys: ['Tab'], desc: 'Navigate forward' },
                  { keys: ['Shift', 'Tab'], desc: 'Navigate backward' },
                  { keys: ['Enter'], desc: 'Activate button/link' },
                  { keys: ['Escape'], desc: 'Close modal/dialog' },
                  { keys: ['Ctrl', 'S'], desc: 'Save changes' },
                  { keys: ['Ctrl', 'K'], desc: 'Command palette' },
                ].map((shortcut, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                    <span className="text-sm">{shortcut.desc}</span>
                    <div className="flex items-center gap-1">
                      {shortcut.keys.map((key, j) => (
                        <span key={j} className="flex items-center">
                          <kbd className="px-2 py-1 text-xs font-semibold bg-muted rounded border">
                            {key}
                          </kbd>
                          {j < shortcut.keys.length - 1 && <span className="mx-1">+</span>}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Help Tab */}
        <TabsContent value="help" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5" />
                Getting Help
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-3">Troubleshooting</h3>
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Can't Find a Product?</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4 list-disc">
                      <li>Clear all filters</li>
                      <li>Use search with partial SKU or name</li>
                      <li>Check if product is in correct category</li>
                    </ul>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Export Not Working?</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4 list-disc">
                      <li>Check browser pop-up settings</li>
                      <li>Try different format (CSV vs JSON)</li>
                      <li>Refresh page and try again</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-primary/5 p-6 rounded-lg text-center">
                <h3 className="font-semibold mb-2">Need More Assistance?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Our support team is here to help
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center text-sm">
                  <div>
                    <strong>Email:</strong>{' '}
                    <a href="mailto:support@uniquesys.com" className="text-primary hover:underline">
                      support@uniquesys.com
                    </a>
                  </div>
                  <div>
                    <strong>Phone:</strong>{' '}
                    <a href="tel:18776698533" className="text-primary hover:underline">
                      1-877-669-8533
                    </a>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
