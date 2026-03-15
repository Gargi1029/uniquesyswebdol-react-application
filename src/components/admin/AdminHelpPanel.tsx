'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { 
  BookOpen, 
  HelpCircle, 
  Video, 
  FileText, 
  Keyboard,
  Lightbulb,
  ExternalLink,
  MessageCircle
} from 'lucide-react';

interface HelpResource {
  title: string;
  description: string;
  icon: any;
  href: string;
  badge?: string;
}

const helpResources: HelpResource[] = [
  {
    title: 'Admin User Guide',
    description: 'Complete guide to using the admin panel',
    icon: BookOpen,
    href: '/ADMIN_QUICK_START.md',
    badge: 'Essential',
  },
  {
    title: 'Accessibility Guide',
    description: 'WCAG 2.2 Level AA compliance documentation',
    icon: HelpCircle,
    href: '/ACCESSIBILITY.md',
  },
  {
    title: 'Architecture Documentation',
    description: 'System architecture and design patterns',
    icon: FileText,
    href: '/ARCHITECTURE.md',
  },
  {
    title: 'Migration Guide',
    description: 'SKU-based asset structure migration',
    icon: FileText,
    href: '/MIGRATION_GUIDE.md',
  },
  {
    title: 'Keyboard Shortcuts',
    description: 'Speed up your workflow with keyboard shortcuts',
    icon: Keyboard,
    href: '#shortcuts',
  },
  {
    title: 'Quick Tips',
    description: 'Pro tips for efficient admin panel usage',
    icon: Lightbulb,
    href: '#tips',
  },
];

const keyboardShortcuts = [
  { keys: ['Tab'], description: 'Navigate between elements' },
  { keys: ['Shift', 'Tab'], description: 'Navigate backwards' },
  { keys: ['Enter'], description: 'Activate buttons/links' },
  { keys: ['Escape'], description: 'Close modals/dialogs' },
  { keys: ['Ctrl', 'S'], description: 'Save changes (when applicable)' },
  { keys: ['Ctrl', 'K'], description: 'Open command palette' },
];

const quickTips = [
  'Use the view toggle to switch between list and thumbnail views for better visualization',
  'Click on product cards to edit details directly',
  'Export inventory data to CSV for offline analysis',
  'Use filters to quickly find low stock or out-of-stock items',
  'All changes are auto-saved to prevent data loss',
  'The dashboard updates in real-time as you make changes',
];

export default function AdminHelpPanel() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
            Help & Resources
          </CardTitle>
          <CardDescription>
            Documentation, guides, and tips for using the admin panel effectively
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Documentation Links */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Documentation</CardTitle>
          <CardDescription>Comprehensive guides and references</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {helpResources.map((resource) => {
              const Icon = resource.icon;
              return (
                <Link
                  key={resource.href}
                  href={resource.href}
                  className="group p-4 rounded-lg border hover:border-primary hover:bg-muted/50 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">
                          {resource.title}
                        </h3>
                        {resource.badge && (
                          <Badge variant="secondary" className="text-xs">
                            {resource.badge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {resource.description}
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Keyboard Shortcuts */}
      <Card id="shortcuts">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Keyboard className="h-5 w-5" aria-hidden="true" />
            Keyboard Shortcuts
          </CardTitle>
          <CardDescription>Speed up your workflow</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {keyboardShortcuts.map((shortcut, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <span className="text-sm text-muted-foreground">
                  {shortcut.description}
                </span>
                <div className="flex items-center gap-1">
                  {shortcut.keys.map((key, i) => (
                    <span key={i} className="flex items-center">
                      <kbd className="px-2 py-1 text-xs font-semibold bg-muted rounded border">
                        {key}
                      </kbd>
                      {i < shortcut.keys.length - 1 && (
                        <span className="mx-1 text-muted-foreground">+</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Tips */}
      <Card id="tips">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Lightbulb className="h-5 w-5" aria-hidden="true" />
            Quick Tips
          </CardTitle>
          <CardDescription>Pro tips for efficient usage</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3" role="list">
            {quickTips.map((tip, index) => (
              <li key={index} className="flex items-start gap-2" role="listitem">
                <span className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-semibold text-primary">
                    {index + 1}
                  </span>
                </span>
                <p className="text-sm text-muted-foreground flex-1">{tip}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Support Contact */}
      <Card className="bg-primary/5">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <MessageCircle className="h-12 w-12 mx-auto text-primary" aria-hidden="true" />
            <div>
              <h3 className="font-semibold mb-1">Need More Help?</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Can't find what you're looking for? Our team is here to help.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button variant="default" asChild>
                  <a href="mailto:support@uniquesys.com">
                    Email Support
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/contact">
                    Contact Form
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
