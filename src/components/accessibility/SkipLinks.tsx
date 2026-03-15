'use client';

import { SKIP_LINKS } from '@/src/lib/accessibility';

/**
 * Skip Links Component - WCAG 2.2 AA Requirement
 * Allows keyboard users to skip repetitive navigation
 */
export default function SkipLinks() {
  return (
    <div className="skip-links">
      {SKIP_LINKS.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className="skip-link"
        >
          {link.label}
        </a>
      ))}
    </div>
  );
}
