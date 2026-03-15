import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, FileText, ExternalLink } from 'lucide-react';
import Link from 'next/link';

const wcagFeatures = [
  'Full keyboard navigation support',
  'Screen reader compatibility (NVDA, JAWS, VoiceOver)',
  'ARIA landmarks and labels throughout',
  'Skip navigation links',
  '4.5:1 minimum color contrast ratio',
  '3px focus indicators',
  'High contrast mode support',
  'Reduced motion support',
  '44px minimum touch target size',
  'Semantic HTML5 structure',
  'Form accessibility with proper labels',
  'Error handling with announcements',
];

const testingTools = [
  { name: 'Lighthouse', purpose: 'Automated accessibility audit' },
  { name: 'axe DevTools', purpose: 'Browser extension for testing' },
  { name: 'NVDA', purpose: 'Screen reader testing (Windows)' },
  { name: 'JAWS', purpose: 'Screen reader testing (Windows)' },
  { name: 'VoiceOver', purpose: 'Screen reader testing (Mac)' },
  { name: 'WAVE', purpose: 'Visual accessibility evaluation' },
];

export default function AccessibilityDocsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Accessibility Documentation</h1>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="default" className="bg-green-600">WCAG 2.2 Level AA</Badge>
          <Badge variant="secondary">Compliant</Badge>
        </div>
        <p className="text-muted-foreground">
          Complete accessibility implementation following WCAG 2.2 Level AA standards
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Compliance Status</CardTitle>
          <CardDescription>
            The entire admin panel meets WCAG 2.2 Level AA requirements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            {wcagFeatures.map((feature, index) => (
              <div key={index} className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>POUR Principles</CardTitle>
          <CardDescription>
            Our implementation follows the four principles of web accessibility
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="font-semibold mb-1">Perceivable</h3>
              <p className="text-sm text-muted-foreground">
                Information and UI components must be presentable to users in ways they can perceive.
                We provide alt text, proper contrast, and multiple sensory modes.
              </p>
            </div>

            <div className="border-l-4 border-green-500 pl-4">
              <h3 className="font-semibold mb-1">Operable</h3>
              <p className="text-sm text-muted-foreground">
                UI components and navigation must be operable. We support full keyboard navigation,
                sufficient time for interactions, and skip links.
              </p>
            </div>

            <div className="border-l-4 border-orange-500 pl-4">
              <h3 className="font-semibold mb-1">Understandable</h3>
              <p className="text-sm text-muted-foreground">
                Information and UI operation must be understandable. We use clear labels,
                consistent navigation, and helpful error messages.
              </p>
            </div>

            <div className="border-l-4 border-purple-500 pl-4">
              <h3 className="font-semibold mb-1">Robust</h3>
              <p className="text-sm text-muted-foreground">
                Content must be robust enough for interpretation by assistive technologies.
                We use semantic HTML and proper ARIA attributes.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Testing Tools</CardTitle>
          <CardDescription>Recommended tools for accessibility testing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            {testingTools.map((tool, index) => (
              <div key={index} className="p-3 border rounded-lg">
                <h3 className="font-semibold text-sm mb-1">{tool.name}</h3>
                <p className="text-xs text-muted-foreground">{tool.purpose}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Keyboard Navigation</CardTitle>
          <CardDescription>All features are fully keyboard accessible</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between p-2 border-b">
              <span>Move forward</span>
              <kbd className="px-2 py-1 bg-muted rounded border font-mono text-xs">Tab</kbd>
            </div>
            <div className="flex items-center justify-between p-2 border-b">
              <span>Move backward</span>
              <kbd className="px-2 py-1 bg-muted rounded border font-mono text-xs">Shift + Tab</kbd>
            </div>
            <div className="flex items-center justify-between p-2 border-b">
              <span>Activate element</span>
              <kbd className="px-2 py-1 bg-muted rounded border font-mono text-xs">Enter</kbd>
            </div>
            <div className="flex items-center justify-between p-2">
              <span>Close modal/dialog</span>
              <kbd className="px-2 py-1 bg-muted rounded border font-mono text-xs">Escape</kbd>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <FileText className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold mb-1">Complete Documentation</h3>
              <p className="text-sm text-muted-foreground mb-2">
                For detailed implementation guides, testing procedures, and code examples, 
                see the full accessibility documentation.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <Link href="/ACCESSIBILITY.md" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                  View ACCESSIBILITY.md
                  <ExternalLink className="h-3 w-3" />
                </Link>
                <Link href="/ACCESSIBILITY_IMPLEMENTATION.md" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                  View Implementation Guide
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
