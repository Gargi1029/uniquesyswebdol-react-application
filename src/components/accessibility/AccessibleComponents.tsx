'use client';

/**
 * Accessible Button Component - WCAG 2.2 Level AA Compliant
 * Extends base button with enhanced accessibility features
 */

import { forwardRef } from 'react';
import { Button as BaseButton } from '@/components/ui/button';
import type { ButtonProps } from '@/components/ui/button';

interface AccessibleButtonProps extends ButtonProps {
  /** Descriptive label for screen readers */
  ariaLabel?: string;
  /** ID of element that describes this button */
  ariaDescribedBy?: string;
  /** Loading state for async operations */
  isLoading?: boolean;
  /** Text to announce when loading */
  loadingText?: string;
}

export const AccessibleButton = forwardRef<HTMLButtonElement, AccessibleButtonProps>(
  (
    {
      children,
      ariaLabel,
      ariaDescribedBy,
      isLoading = false,
      loadingText = 'Loading',
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <BaseButton
        ref={ref}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-busy={isLoading}
        aria-disabled={disabled || isLoading}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <span className="sr-only">{loadingText}</span>
            {children}
          </>
        ) : (
          children
        )}
      </BaseButton>
    );
  }
);

AccessibleButton.displayName = 'AccessibleButton';

/**
 * Accessible Link Component - WCAG 2.2 Level AA Compliant
 */

import Link from 'next/link';

interface AccessibleLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  /** Descriptive label for screen readers */
  ariaLabel?: string;
  /** Mark as current page */
  isCurrent?: boolean;
  /** Open in new tab */
  external?: boolean;
}

export function AccessibleLink({
  href,
  children,
  className = '',
  ariaLabel,
  isCurrent = false,
  external = false,
}: AccessibleLinkProps) {
  const externalProps = external
    ? {
        target: '_blank',
        rel: 'noopener noreferrer',
        'aria-label': ariaLabel
          ? `${ariaLabel} (opens in new tab)`
          : 'Link opens in new tab',
      }
    : { 'aria-label': ariaLabel };

  return (
    <Link
      href={href}
      className={className}
      aria-current={isCurrent ? 'page' : undefined}
      {...externalProps}
    >
      {children}
      {external && <span className="sr-only"> (opens in new tab)</span>}
    </Link>
  );
}

/**
 * Accessible Form Field Component
 */

interface AccessibleFormFieldProps {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'number' | 'password';
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

export function AccessibleFormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  hint,
  required = false,
  className = '',
}: AccessibleFormFieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div className={`space-y-2 ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {required && (
          <span className="text-destructive ml-1" aria-label="required">
            *
          </span>
        )}
      </label>

      {hint && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}

      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-3 py-2 border rounded-md ${
          error ? 'border-destructive' : 'border-input'
        }`}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={
          [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined
        }
      />

      {error && (
        <div id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </div>
      )}
    </div>
  );
}
