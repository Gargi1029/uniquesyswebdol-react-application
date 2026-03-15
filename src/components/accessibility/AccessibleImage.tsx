'use client';

import Image from 'next/image';
import { useId } from 'react';

interface AccessibleImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  isDecorative?: boolean;
  longDescription?: string;
}

/**
 * Accessible Image Component - WCAG 2.2 AA Compliant
 * Ensures all images have proper alt text and descriptions
 */
export default function AccessibleImage({
  src,
  alt,
  width,
  height,
  className = '',
  priority = false,
  isDecorative = false,
  longDescription,
}: AccessibleImageProps) {
  const imageId = useId();

  // Decorative images should have empty alt
  const altText = isDecorative ? '' : alt;
  
  // Generate unique ID for long description
  const descId = longDescription ? `img-desc-${imageId.replace(/:/g, '')}` : undefined;

  return (
    <>
      <Image
        src={src}
        alt={altText}
        width={width}
        height={height}
        className={className}
        priority={priority}
        aria-describedby={descId}
        role={isDecorative ? 'presentation' : undefined}
      />
      {longDescription && descId && (
        <p id={descId} className="sr-only">
          {longDescription}
        </p>
      )}
    </>
  );
}
