/**
 * Validation schemas for API requests
 * Prevents invalid data from corrupting JSON files
 */

/**
 * Validate about page data
 */
export function validateAboutData(data: any): boolean {
  if (!data || typeof data !== 'object') return false;
  
  // Required fields
  if (typeof data.title !== 'string' || !data.title.trim()) return false;
  if (typeof data.subtitle !== 'string') return false;
  if (typeof data.description !== 'string') return false;
  
  // Optional arrays
  if (data.values && !Array.isArray(data.values)) return false;
  if (data.team && !Array.isArray(data.team)) return false;
  
  return true;
}

/**
 * Validate contact page data
 */
export function validateContactData(data: any): boolean {
  if (!data || typeof data !== 'object') return false;
  
  // Required fields
  if (typeof data.title !== 'string' || !data.title.trim()) return false;
  
  // Optional fields but must be correct type if present
  if (data.email && typeof data.email !== 'string') return false;
  if (data.phone && typeof data.phone !== 'string') return false;
  if (data.address && typeof data.address !== 'string') return false;
  if (data.workingHours && !Array.isArray(data.workingHours)) return false;
  
  return true;
}

/**
 * Validate service data
 */
export function validateServiceData(data: any): boolean {
  if (!data || typeof data !== 'object') return false;
  
  // Required fields
  if (typeof data.id !== 'string' || !data.id.trim()) return false;
  if (typeof data.title !== 'string' || !data.title.trim()) return false;
  if (typeof data.description !== 'string') return false;
  
  // Optional fields
  if (data.features && !Array.isArray(data.features)) return false;
  if (data.icon && typeof data.icon !== 'string') return false;
  
  return true;
}

/**
 * Validate services array
 */
export function validateServicesArray(data: any): boolean {
  if (!Array.isArray(data)) return false;
  return data.every(validateServiceData);
}

/**
 * Validate job posting data
 */
export function validateJobData(data: any): boolean {
  if (!data || typeof data !== 'object') return false;
  
  // Required fields
  if (typeof data.id !== 'string' || !data.id.trim()) return false;
  if (typeof data.title !== 'string' || !data.title.trim()) return false;
  if (typeof data.department !== 'string' || !data.department.trim()) return false;
  if (typeof data.location !== 'string' || !data.location.trim()) return false;
  if (typeof data.type !== 'string' || !data.type.trim()) return false;
  
  // Optional arrays
  if (data.requirements && !Array.isArray(data.requirements)) return false;
  if (data.responsibilities && !Array.isArray(data.responsibilities)) return false;
  
  // Optional fields
  if (data.status && !['active', 'inactive'].includes(data.status)) return false;
  
  return true;
}

/**
 * Validate careers array
 */
export function validateCareersArray(data: any): boolean {
  if (!Array.isArray(data)) return false;
  return data.every(validateJobData);
}

/**
 * Validate download item data
 */
export function validateDownloadData(data: any): boolean {
  if (!data || typeof data !== 'object') return false;
  
  // Required fields
  if (typeof data.id !== 'string' || !data.id.trim()) return false;
  if (typeof data.name !== 'string' || !data.name.trim()) return false;
  if (typeof data.filename !== 'string' || !data.filename.trim()) return false;
  
  // Optional fields
  if (data.description && typeof data.description !== 'string') return false;
  if (data.category && typeof data.category !== 'string') return false;
  if (data.size && typeof data.size !== 'number') return false;
  
  return true;
}

/**
 * Validate downloads array
 */
export function validateDownloadsArray(data: any): boolean {
  if (!Array.isArray(data)) return false;
  return data.every(validateDownloadData);
}

/**
 * Validate settings data
 */
export function validateSettingsData(data: any): boolean {
  if (!data || typeof data !== 'object') return false;
  
  // Optional but typed fields
  if (data.siteName && typeof data.siteName !== 'string') return false;
  if (data.siteDescription && typeof data.siteDescription !== 'string') return false;
  if (data.logo && typeof data.logo !== 'string') return false;
  if (data.primaryColor && typeof data.primaryColor !== 'string') return false;
  if (data.email && typeof data.email !== 'string') return false;
  if (data.phone && typeof data.phone !== 'string') return false;
  if (data.socialMedia && typeof data.socialMedia !== 'object') return false;
  
  return true;
}

/**
 * Generic validator that checks for basic JSON structure
 */
export function validateJSON(data: any): boolean {
  if (data === null || data === undefined) return false;
  
  try {
    // Check if it's a valid JSON-serializable object
    JSON.stringify(data);
    return true;
  } catch {
    return false;
  }
}

/**
 * Sanitize string input (remove potential XSS)
 */
export function sanitizeString(str: string): string {
  if (typeof str !== 'string') return '';
  
  return str
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
}

/**
 * Validate email format
 */
export function validateEmail(email: string): boolean {
  if (typeof email !== 'string') return false;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone format (basic check)
 */
export function validatePhone(phone: string): boolean {
  if (typeof phone !== 'string') return false;
  
  // Allow digits, spaces, dashes, parentheses, plus sign
  const phoneRegex = /^[\d\s\-\(\)\+]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

/**
 * Validate URL format
 */
export function validateURL(url: string): boolean {
  if (typeof url !== 'string') return false;
  
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
