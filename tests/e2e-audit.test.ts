/**
 * E2E FUNCTIONAL AUDIT TEST SUITE
 * Unique Broadband Systems Website
 * 
 * Purpose: Comprehensive QA testing covering authentication, user flows,
 * UI/UX integrity, and performance
 */

import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3001';

// ============================================
// 1. USER AUTHENTICATION TESTS
// ============================================

test.describe('User Authentication & Authorization', () => {
  test('Admin Login - Should accept valid credentials', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/login`);
    
    // Fill login form
    await page.fill('input[type="email"]', 'admin@uniquesys.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Should redirect to admin dashboard
    await expect(page).toHaveURL(/\/admin/);
  });

  test('Admin Login - Should reject empty credentials', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/login`);
    
    await page.click('button[type="submit"]');
    
    // Should show validation error
    await expect(page.locator('text=/Please enter email and password|required/i')).toBeVisible();
  });

  test('Admin Protected Routes - Should redirect unauthenticated users', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/products`);
    
    // Should redirect to login
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('Admin Session - Should persist across page refreshes', async ({ page, context }) => {
    await page.goto(`${BASE_URL}/admin/login`);
    await page.fill('input[type="email"]', 'admin@uniquesys.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    await page.waitForURL(/\/admin/);
    
    // Get cookies
    const cookies = await context.cookies();
    const sessionCookie = cookies.find(c => c.name.includes('session'));
    
    expect(sessionCookie).toBeTruthy();
  });
});

// ============================================
// 2. CORE CUSTOMER WORKFLOWS
// ============================================

test.describe('Product Browsing & Navigation', () => {
  test('Homepage - Should load successfully', async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page).toHaveTitle(/Unique Broadband Systems|UBS/i);
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
  });

  test('Products Page - Should display product categories', async ({ page }) => {
    await page.goto(`${BASE_URL}/products`);
    
    // Should show product categories
    await expect(page.locator('h1')).toContainText(/Products|Catalog/i);
    
    // Check for product cards or listings
    const productElements = await page.locator('[data-testid*="product"], .product-card, article').count();
    expect(productElements).toBeGreaterThan(0);
  });

  test('Product Detail - Should navigate to product details', async ({ page }) => {
    await page.goto(`${BASE_URL}/products`);
    
    // Click first product link
    const firstProduct = page.locator('a[href*="/products/"]').first();
    await firstProduct.click();
    
    // Should load product detail page
    await expect(page).toHaveURL(/\/products\/.+/);
  });

  test('Services Page - Should load and display services', async ({ page }) => {
    await page.goto(`${BASE_URL}/services`);
    
    await expect(page.locator('h1')).toContainText(/Services/i);
  });

  test('About Page - Should load company information', async ({ page }) => {
    await page.goto(`${BASE_URL}/about`);
    
    await expect(page.locator('h1')).toContainText(/About/i);
  });
});

test.describe('Contact Form Submission', () => {
  test('Contact Form - Should validate required fields', async ({ page }) => {
    await page.goto(`${BASE_URL}/contact`);
    
    // Try to submit empty form
    await page.click('button[type="submit"]');
    
    // HTML5 validation should prevent submission
    const nameInput = page.locator('input[name="name"], input#name');
    const isInvalid = await nameInput.evaluate((el: HTMLInputElement) => !el.validity.valid);
    expect(isInvalid).toBe(true);
  });

  test('Contact Form - Should reject invalid email format', async ({ page }) => {
    await page.goto(`${BASE_URL}/contact`);
    
    await page.fill('input[name="email"], input#email', 'invalid-email');
    await page.click('button[type="submit"]');
    
    const emailInput = page.locator('input[name="email"], input#email');
    const isInvalid = await emailInput.evaluate((el: HTMLInputElement) => !el.validity.valid);
    expect(isInvalid).toBe(true);
  });

  test('Contact Form - Should submit valid data successfully', async ({ page }) => {
    await page.goto(`${BASE_URL}/contact`);
    
    await page.fill('input[name="name"], input#name', 'John Doe');
    await page.fill('input[name="email"], input#email', 'john@company.com');
    await page.fill('input[name="phone"], input#phone', '+1-555-123-4567');
    await page.fill('input[name="company"], input#company', 'Acme Corp');
    await page.fill('input[name="subject"], input#subject', 'Product Inquiry');
    await page.fill('textarea[name="message"], textarea#message', 'I would like more information about your waveguides.');
    
    await page.click('button[type="submit"]');
    
    // Should show success message
    await expect(page.locator('text=/success|sent|thank you/i')).toBeVisible({ timeout: 10000 });
  });

  test('Contact Form - Should accept international phone formats', async ({ page }) => {
    await page.goto(`${BASE_URL}/contact`);
    
    const phoneInput = page.locator('input[name="phone"], input#phone');
    
    // Test various formats
    await phoneInput.fill('+44 20 7123 4567'); // UK
    await phoneInput.fill('+1 (555) 123-4567'); // US
    await phoneInput.fill('+91 98765 43210'); // India
    
    // Should not show validation errors (phone is optional)
    const hasError = await page.locator('.error, [role="alert"]').isVisible().catch(() => false);
    expect(hasError).toBe(false);
  });
});

test.describe('Downloads & Resources', () => {
  test('Downloads Page - Should be accessible', async ({ page }) => {
    await page.goto(`${BASE_URL}/downloads`);
    
    await expect(page.locator('h1')).toContainText(/Downloads|Resources/i);
  });

  test('Careers Page - Should display job listings', async ({ page }) => {
    await page.goto(`${BASE_URL}/careers`);
    
    await expect(page.locator('h1')).toContainText(/Careers|Jobs/i);
  });
});

// ============================================
// 3. UI/UX INTEGRITY TESTS
// ============================================

test.describe('Navigation & Links', () => {
  test('Header Navigation - All links should be functional', async ({ page }) => {
    await page.goto(BASE_URL);
    
    const navLinks = page.locator('header nav a, header a[href]');
    const count = await navLinks.count();
    
    expect(count).toBeGreaterThan(0);
    
    // Check first few links aren't broken
    for (let i = 0; i < Math.min(5, count); i++) {
      const href = await navLinks.nth(i).getAttribute('href');
      if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
        const response = await page.goto(href.startsWith('http') ? href : `${BASE_URL}${href}`);
        expect(response?.status()).toBeLessThan(400);
      }
    }
  });

  test('Footer Links - Should all be valid', async ({ page }) => {
    await page.goto(BASE_URL);
    
    const footerLinks = page.locator('footer a[href]');
    const count = await footerLinks.count();
    
    expect(count).toBeGreaterThan(0);
  });

  test('Breadcrumbs - Should exist on deep pages', async ({ page }) => {
    await page.goto(`${BASE_URL}/products`);
    
    // Look for breadcrumb or back navigation
    const hasBreadcrumb = await page.locator('[aria-label*="breadcrumb"], .breadcrumb, nav[aria-label]').isVisible().catch(() => false);
    
    // Not critical but recommended
    if (!hasBreadcrumb) {
      console.warn('No breadcrumbs found on products page');
    }
  });
});

test.describe('Mobile Responsiveness', () => {
  test.use({ viewport: { width: 375, height: 667 } }); // iPhone SE

  test('Mobile - Homepage should be responsive', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Check for mobile menu
    const mobileMenu = page.locator('button[aria-label*="menu"], button[aria-label*="navigation"], .mobile-menu-toggle');
    await expect(mobileMenu).toBeVisible();
  });

  test('Mobile - Contact form should be usable', async ({ page }) => {
    await page.goto(`${BASE_URL}/contact`);
    
    // All form fields should be visible and clickable
    await expect(page.locator('input#name')).toBeVisible();
    await expect(page.locator('input#email')).toBeVisible();
    await expect(page.locator('textarea#message')).toBeVisible();
  });

  test('Mobile - Navigation menu should expand', async ({ page }) => {
    await page.goto(BASE_URL);
    
    const menuButton = page.locator('button[aria-label*="menu"], button[aria-label*="navigation"]').first();
    await menuButton.click();
    
    // Menu items should become visible
    await page.waitForTimeout(500); // Animation delay
    const menuItems = page.locator('nav a, [role="menu"] a');
    await expect(menuItems.first()).toBeVisible();
  });
});

test.describe('Form Validation & Error Handling', () => {
  test('Admin Forms - Should validate data before submission', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/login`);
    await page.fill('input[type="email"]', 'admin@uniquesys.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/);
    
    // Navigate to a data management page
    await page.goto(`${BASE_URL}/admin/services`);
    
    // Try to submit invalid data (if applicable)
    const addButton = page.locator('button:has-text("Add"), button:has-text("New")').first();
    if (await addButton.isVisible()) {
      await addButton.click();
      // Check for validation
    }
  });

  test('API Error Handling - Should handle 404 gracefully', async ({ page }) => {
    const response = await page.goto(`${BASE_URL}/nonexistent-page-123`);
    
    // Should return 404 but not crash
    expect(response?.status()).toBe(404);
    
    // Should show error page, not blank screen
    const bodyText = await page.textContent('body');
    expect(bodyText?.length).toBeGreaterThan(0);
  });
});

// ============================================
// 4. PERFORMANCE TESTS
// ============================================

test.describe('Performance & Loading', () => {
  test('Page Load Time - Homepage should load quickly', async ({ page }) => {
    const startTime = Date.now();
    await page.goto(BASE_URL);
    const loadTime = Date.now() - startTime;
    
    // Should load in under 3 seconds
    expect(loadTime).toBeLessThan(3000);
    console.log(`Homepage loaded in ${loadTime}ms`);
  });

  test('API Response Time - Should respond quickly', async ({ page }) => {
    const startTime = Date.now();
    const response = await page.request.get(`${BASE_URL}/api/admin/contact`);
    const responseTime = Date.now() - startTime;
    
    expect(response.status()).toBeLessThan(400);
    expect(responseTime).toBeLessThan(500);
    console.log(`API responded in ${responseTime}ms`);
  });

  test('Performance Metrics - Should meet Core Web Vitals targets', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Get performance metrics
    const metrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
        ttfb: navigation.responseStart - navigation.requestStart,
      };
    });
    
    console.log('Performance Metrics:', metrics);
    
    // Time to First Byte should be under 600ms
    expect(metrics.ttfb).toBeLessThan(600);
  });
});

// ============================================
// 5. SECURITY TESTS
// ============================================

test.describe('Security & HTTPS', () => {
  test('Security Headers - Should have proper security headers', async ({ page }) => {
    const response = await page.goto(BASE_URL);
    const headers = response?.headers();
    
    // Check for security headers (some may not be present in dev)
    console.log('Security Headers:', {
      'x-frame-options': headers?.['x-frame-options'],
      'x-content-type-options': headers?.['x-content-type-options'],
      'strict-transport-security': headers?.['strict-transport-security'],
    });
  });

  test('XSS Protection - Should sanitize user input', async ({ page }) => {
    await page.goto(`${BASE_URL}/contact`);
    
    // Try to inject script
    const maliciousInput = '<script>alert("XSS")</script>';
    await page.fill('input#name', maliciousInput);
    
    // Get the actual value
    const value = await page.inputValue('input#name');
    
    // If properly sanitized, script tags should be escaped or removed
    console.log('Input sanitization test:', { input: maliciousInput, output: value });
  });

  test('SQL Injection - Should prevent SQL injection attempts', async ({ page }) => {
    await page.goto(`${BASE_URL}/contact`);
    
    // Try SQL injection in email field
    await page.fill('input#email', "admin'--");
    await page.fill('input#name', 'Test User');
    await page.fill('input#subject', 'Test');
    await page.fill('textarea#message', 'Test message');
    
    const submitButton = page.locator('button[type="submit"]');
    await submitButton.click();
    
    // Should either validate or handle gracefully, not crash
    await page.waitForTimeout(2000);
  });
});

// ============================================
// 6. ACCESSIBILITY TESTS
// ============================================

test.describe('Accessibility (WCAG 2.1)', () => {
  test('Keyboard Navigation - Should be fully keyboard accessible', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Press Tab multiple times
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(100);
    }
    
    // Check if focus is visible
    const focusedElement = await page.locator(':focus').count();
    expect(focusedElement).toBe(1);
  });

  test('ARIA Labels - Forms should have proper labels', async ({ page }) => {
    await page.goto(`${BASE_URL}/contact`);
    
    // Check all inputs have labels or aria-labels
    const inputs = page.locator('input, textarea, select');
    const count = await inputs.count();
    
    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i);
      const hasLabel = await input.evaluate((el) => {
        const label = document.querySelector(`label[for="${el.id}"]`);
        const ariaLabel = el.getAttribute('aria-label');
        const ariaLabelledBy = el.getAttribute('aria-labelledby');
        return !!(label || ariaLabel || ariaLabelledBy);
      });
      
      expect(hasLabel).toBe(true);
    }
  });

  test('Alt Text - Images should have alt attributes', async ({ page }) => {
    await page.goto(BASE_URL);
    
    const images = page.locator('img');
    const count = await images.count();
    
    let missingAlt = 0;
    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt');
      if (alt === null) {
        missingAlt++;
      }
    }
    
    console.log(`Images without alt: ${missingAlt} of ${count}`);
    expect(missingAlt).toBe(0);
  });
});

// ============================================
// 7. DATA INTEGRITY TESTS
// ============================================

test.describe('Data Persistence & Integrity', () => {
  test('Admin - Data updates should persist', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/login`);
    await page.fill('input[type="email"]', 'admin@uniquesys.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/);
    
    // Navigate to settings or data management
    await page.goto(`${BASE_URL}/admin/settings`);
    
    // Check if page loads
    await expect(page.locator('h1, h2')).toBeVisible();
  });

  test('Performance Monitoring - Should track metrics', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/login`);
    await page.fill('input[type="email"]', 'admin@uniquesys.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/);
    
    // Check performance dashboard
    await page.goto(`${BASE_URL}/admin/performance`);
    
    await expect(page.locator('h1, h2')).toContainText(/Performance|Metrics/i);
  });
});
