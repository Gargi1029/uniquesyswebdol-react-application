'use client';

import { Button } from '@/components/ui/button';
import { LayoutGrid, List } from 'lucide-react';

export type ViewMode = 'list' | 'thumbnail';

interface ViewToggleProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  className?: string;
}

/**
 * Accessible View Toggle Component
 * Allows users to switch between list and thumbnail views
 * WCAG 2.2 AA Compliant with keyboard navigation and ARIA labels
 */
export default function ViewToggle({ currentView, onViewChange, className = '' }: ViewToggleProps) {
  return (
    <div
      className={`flex items-center gap-2 ${className}`}
      role="group"
      aria-label="View mode selection"
    >
      <span className="text-sm font-medium text-muted-foreground mr-2">
        View:
      </span>
      
      <Button
        variant={currentView === 'list' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onViewChange('list')}
        aria-label="Switch to list view"
        aria-pressed={currentView === 'list'}
        className="gap-2"
      >
        <List className="h-4 w-4" aria-hidden="true" />
        <span>List</span>
      </Button>

      <Button
        variant={currentView === 'thumbnail' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onViewChange('thumbnail')}
        aria-label="Switch to thumbnail view"
        aria-pressed={currentView === 'thumbnail'}
        className="gap-2"
      >
        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
        <span>Thumbnail</span>
      </Button>
    </div>
  );
}
