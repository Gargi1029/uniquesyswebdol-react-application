/**
 * ACCESSIBILITY UTILITIES - WCAG 2.2 Level AA Compliance
 * 
 * This module provides utilities for ensuring WCAG 2.2 Level AA compliance
 * across the entire application (frontend and backend).
 * 
 * POUR Principles:
 * - Perceivable: Information must be presentable to users
 * - Operable: UI components must be operable
 * - Understandable: Information must be understandable
 * - Robust: Content must work with assistive technologies
 */

/**
 * Checks if color contrast meets WCAG AA standards
 * AA requires: 4.5:1 for normal text, 3:1 for large text
 */
export function calculateContrastRatio(foreground: string, background: string): number {
  const getLuminance = (hex: string) => {
    const rgb = parseInt(hex.replace('#', ''), 16);
    const r = ((rgb >> 16) & 0xff) / 255;
    const g = ((rgb >> 8) & 0xff) / 255;
    const b = (rgb & 0xff) / 255;

    const [rs, gs, bs] = [r, g, b].map((c) =>
      c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
    );

    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const l1 = getLuminance(foreground);
  const l2 = getLuminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Validates if contrast meets WCAG AA standards
 */
export function meetsContrastRequirements(
  foreground: string,
  background: string,
  fontSize: number = 16,
  isBold: boolean = false
): { passes: boolean; ratio: number; required: number } {
  const ratio = calculateContrastRatio(foreground, background);
  const isLargeText = fontSize >= 18 || (fontSize >= 14 && isBold);
  const required = isLargeText ? 3 : 4.5;

  return {
    passes: ratio >= required,
    ratio,
    required,
  };
}

/**
 * Generates ARIA-describedby ID for form fields
 */
export function generateAriaId(baseId: string, suffix: string): string {
  return `${baseId}-${suffix}`;
}

/**
 * Creates accessible announcement for screen readers
 */
export function announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite') {
  if (typeof document === 'undefined') return;

  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = message;

  document.body.appendChild(announcement);

  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
}

/**
 * Manages focus trap for modals and dialogs
 */
export class FocusTrap {
  private container: HTMLElement;
  private firstFocusable: HTMLElement | null = null;
  private lastFocusable: HTMLElement | null = null;
  private previouslyFocused: HTMLElement | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  activate() {
    this.previouslyFocused = document.activeElement as HTMLElement;
    this.updateFocusableElements();
    this.firstFocusable?.focus();
    this.container.addEventListener('keydown', this.handleKeyDown);
  }

  deactivate() {
    this.container.removeEventListener('keydown', this.handleKeyDown);
    this.previouslyFocused?.focus();
  }

  private updateFocusableElements() {
    const focusableSelectors = [
      'a[href]',
      'button:not([disabled])',
      'textarea:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(',');

    const focusableElements = Array.from(
      this.container.querySelectorAll<HTMLElement>(focusableSelectors)
    );

    this.firstFocusable = focusableElements[0] || null;
    this.lastFocusable = focusableElements[focusableElements.length - 1] || null;
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      if (document.activeElement === this.firstFocusable) {
        e.preventDefault();
        this.lastFocusable?.focus();
      }
    } else {
      if (document.activeElement === this.lastFocusable) {
        e.preventDefault();
        this.firstFocusable?.focus();
      }
    }
  };
}

/**
 * Keyboard navigation handler
 */
export function handleArrowKeyNavigation(
  e: KeyboardEvent,
  items: HTMLElement[],
  currentIndex: number,
  onSelect: (index: number) => void
) {
  let newIndex = currentIndex;

  switch (e.key) {
    case 'ArrowDown':
    case 'ArrowRight':
      e.preventDefault();
      newIndex = (currentIndex + 1) % items.length;
      break;
    case 'ArrowUp':
    case 'ArrowLeft':
      e.preventDefault();
      newIndex = (currentIndex - 1 + items.length) % items.length;
      break;
    case 'Home':
      e.preventDefault();
      newIndex = 0;
      break;
    case 'End':
      e.preventDefault();
      newIndex = items.length - 1;
      break;
    case 'Enter':
    case ' ':
      e.preventDefault();
      onSelect(currentIndex);
      return;
    default:
      return;
  }

  items[newIndex]?.focus();
  onSelect(newIndex);
}

/**
 * Validates form accessibility
 */
export function validateFormAccessibility(formElement: HTMLFormElement): {
  issues: string[];
  passes: boolean;
} {
  const issues: string[] = [];

  // Check all inputs have labels
  const inputs = formElement.querySelectorAll('input, select, textarea');
  inputs.forEach((input) => {
    const id = input.id;
    if (!id) {
      issues.push(`Input missing ID: ${input.outerHTML.substring(0, 50)}`);
      return;
    }

    const label = formElement.querySelector(`label[for="${id}"]`);
    const ariaLabel = input.getAttribute('aria-label');
    const ariaLabelledby = input.getAttribute('aria-labelledby');

    if (!label && !ariaLabel && !ariaLabelledby) {
      issues.push(`Input missing label: ${id}`);
    }
  });

  // Check error messages have aria-describedby
  const errorMessages = formElement.querySelectorAll('[role="alert"]');
  errorMessages.forEach((error) => {
    const id = error.id;
    if (!id) {
      issues.push('Error message missing ID');
    }
  });

  return {
    issues,
    passes: issues.length === 0,
  };
}

/**
 * WCAG 2.2 Level AA Checklist
 */
export const WCAG_CHECKLIST = {
  perceivable: {
    textAlternatives: 'Provide text alternatives for non-text content',
    timeBasedMedia: 'Provide alternatives for time-based media',
    adaptable: 'Create content that can be presented in different ways',
    distinguishable: 'Make it easier to see and hear content',
  },
  operable: {
    keyboardAccessible: 'Make all functionality available from keyboard',
    enoughTime: 'Provide users enough time to read and use content',
    seizures: 'Do not design content that causes seizures',
    navigable: 'Provide ways to help users navigate and find content',
    inputModalities: 'Make it easier to operate functionality',
  },
  understandable: {
    readable: 'Make text content readable and understandable',
    predictable: 'Make web pages appear and operate in predictable ways',
    inputAssistance: 'Help users avoid and correct mistakes',
  },
  robust: {
    compatible: 'Maximize compatibility with current and future user agents',
  },
};

/**
 * Skip link configuration
 */
export const SKIP_LINKS = [
  { href: '#main-content', label: 'Skip to main content' },
  { href: '#navigation', label: 'Skip to navigation' },
  { href: '#footer', label: 'Skip to footer' },
];

/**
 * Landmark regions
 */
export const LANDMARK_ROLES = {
  banner: 'Site header and logo',
  navigation: 'Navigation menus',
  main: 'Main content area',
  complementary: 'Supporting content',
  contentinfo: 'Footer information',
  search: 'Search functionality',
  form: 'Form region',
} as const;
