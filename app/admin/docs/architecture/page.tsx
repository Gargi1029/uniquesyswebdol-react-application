import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, ExternalLink } from 'lucide-react';
import Link from 'next/link';

const architectureDocs = [
  {
    title: 'System Architecture',
    file: '/ARCHITECTURE.md',
    description: 'Overall system design and component structure',
  },
  {
    title: 'First Guide',
    file: '/ARCHITECTURE_FIRST_GUIDE.md',
    description: 'Getting started with the architecture',
  },
  {
    title: 'Implementation Guide',
    file: '/IMPLEMENTATION_GUIDE.md',
    description: 'Step-by-step implementation instructions',
  },
];

export default function ArchitectureDocsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Architecture Documentation</h1>
        <p className="text-muted-foreground">
          System design, patterns, and implementation guides
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Overview</CardTitle>
          <CardDescription>
            UBS website is built with Next.js 16, featuring server-side rendering, 
            API routes, and a modern component architecture
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Tech Stack</h3>
              <ul className="grid sm:grid-cols-2 gap-2 text-sm">
                <li className="flex items-center gap-2">
                  <span className="font-mono bg-primary/10 px-2 py-0.5 rounded">Next.js 16</span>
                  <span className="text-muted-foreground">Framework</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono bg-primary/10 px-2 py-0.5 rounded">React 19</span>
                  <span className="text-muted-foreground">UI Library</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono bg-primary/10 px-2 py-0.5 rounded">TypeScript</span>
                  <span className="text-muted-foreground">Language</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono bg-primary/10 px-2 py-0.5 rounded">Tailwind CSS</span>
                  <span className="text-muted-foreground">Styling</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {architectureDocs.map((doc) => (
          <Card key={doc.file} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle className="text-lg">{doc.title}</CardTitle>
                    <CardDescription>{doc.description}</CardDescription>
                  </div>
                </div>
                <Link href={doc.file} target="_blank">
                  <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-primary" />
                </Link>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
