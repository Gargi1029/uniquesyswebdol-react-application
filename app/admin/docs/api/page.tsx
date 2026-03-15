import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Code2, FileText, ExternalLink } from 'lucide-react';
import Link from 'next/link';

const apiEndpoints = [
  {
    method: 'GET',
    path: '/api/products',
    description: 'List all products with optional filtering',
    params: '?category=waveguides&search=WR-90',
  },
  {
    method: 'GET',
    path: '/api/products/:id',
    description: 'Get single product by ID or SKU',
    params: '',
  },
  {
    method: 'POST',
    path: '/api/products',
    description: 'Create a new product',
    params: '',
  },
  {
    method: 'PUT',
    path: '/api/products/:id',
    description: 'Update existing product',
    params: '',
  },
  {
    method: 'DELETE',
    path: '/api/products/:id',
    description: 'Delete a product',
    params: '',
  },
  {
    method: 'GET',
    path: '/api/categories',
    description: 'List all product categories',
    params: '',
  },
  {
    method: 'GET',
    path: '/api/downloads',
    description: 'List downloadable resources',
    params: '',
  },
  {
    method: 'GET',
    path: '/api/models',
    description: 'List 3D models',
    params: '',
  },
];

const methodColors: Record<string, string> = {
  GET: 'bg-blue-100 text-blue-800',
  POST: 'bg-green-100 text-green-800',
  PUT: 'bg-orange-100 text-orange-800',
  DELETE: 'bg-red-100 text-red-800',
};

export default function APIReferencePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">API Reference</h1>
        <p className="text-muted-foreground">
          REST API endpoints for products, categories, and resources
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Base URL</CardTitle>
          <CardDescription>All API endpoints are relative to:</CardDescription>
        </CardHeader>
        <CardContent>
          <code className="block p-3 bg-muted rounded-lg font-mono text-sm">
            https://uniquesys.com/api
          </code>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Endpoints</CardTitle>
          <CardDescription>Available API routes and methods</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {apiEndpoints.map((endpoint, index) => (
              <div key={index} className="border rounded-lg p-4 hover:border-primary transition-colors">
                <div className="flex items-start gap-3">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${methodColors[endpoint.method]}`}>
                    {endpoint.method}
                  </span>
                  <div className="flex-1 min-w-0">
                    <code className="text-sm font-mono block mb-1">
                      {endpoint.path}
                      {endpoint.params && (
                        <span className="text-muted-foreground">{endpoint.params}</span>
                      )}
                    </code>
                    <p className="text-sm text-muted-foreground">
                      {endpoint.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Example Request</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold mb-2">Get Product by SKU</h3>
              <pre className="p-4 bg-muted rounded-lg text-sm font-mono overflow-x-auto">
{`fetch('https://uniquesys.com/api/products/WG-X-001')
  .then(res => res.json())
  .then(data => console.log(data));`}
              </pre>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">Response</h3>
              <pre className="p-4 bg-muted rounded-lg text-sm font-mono overflow-x-auto">
{`{
  "sku": "WG-X-001",
  "name": "Waveguide WR-90",
  "category": "waveguides",
  "price": 299.99,
  "stock": 50,
  "description": "High-quality waveguide component",
  "images": ["/images/products/wg-x-001.jpg"],
  "model3d": "/models/wg-x-001.glb"
}`}
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Code2 className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold mb-1">Need More Details?</h3>
              <p className="text-sm text-muted-foreground mb-2">
                For complete API documentation including authentication, error codes, and rate limits, 
                see the technical documentation.
              </p>
              <Link href="/ARCHITECTURE.md" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                View Full Documentation
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
