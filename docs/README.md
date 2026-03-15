# Documentation

## Current Documentation (Active)

These documents reflect the current state of the UBS admin system:

- **ADMIN_QUICK_START.md** - Quick start guide for admin panel
- **ADMIN_VISUAL_GUIDE.md** - Visual reference for admin features
- **ADMIN_IA_GUIDE.md** - Information architecture guide
- **ORDER_MANAGEMENT_GUIDE.md** - Orders management documentation
- **EMAIL_BACKEND_GUIDE.md** - Email integration documentation
- **SUPABASE_README.md** - Supabase database setup
- **ACCESSIBILITY.md** - Accessibility standards
- **ACCESSIBILITY_IMPLEMENTATION.md** - Accessibility implementation details
- **SEO_ARCHITECTURE.md** - SEO structure and strategy
- **SEO_IMPLEMENTATION_GUIDE.md** - SEO implementation guide
- **SEO_IMPLEMENTATION_SUMMARY.md** - SEO quick summary
- **SEO_QUICK_REFERENCE.md** - SEO quick reference
- **UX_INFORMATION_ARCHITECTURE.md** - UX and IA documentation

## Archive (Historical)

These documents are kept for reference but may be outdated:

- **CARBON_ADMIN_*.md** - Carbon Design System documentation (no longer used)
- **BUILD_SUCCESS.md** - Build notes
- **TRACKING_CLEANUP.md** - Old cleanup tracking
- **ARCHITECTURE.md** - Original architecture documentation
- **IMPLEMENTATION_GUIDE.md** - Original implementation guide
- **MIGRATION_GUIDE.md** - Migration notes

## System Overview

The UBS admin system is built with:
- **Next.js 16.0.10** with Turbopack
- **Dark sidebar design** (#1a1a1a background)
- **JSON-based content management** for products, services, careers, about, contact, downloads
- **Location tracking** via ipapi.co for contact submissions
- **RESTful API routes** at `/api/admin/*`

## Navigation Structure

1. **Orders** (Landing page) - Customer inquiries
2. **Site Editor** (Dropdown menu)
   - Products - Product inventory management
   - Services - RF/Microwave solutions
   - Careers - Job postings
3. **Data & Backup** - Database exports

## Key Features

- Dark theme admin interface with UBS blue accents (#00AEEF)
- Sticky header and sidebar navigation
- Backend-connected content management for all pages
- File upload system for catalogs/downloads
- IP-based location tracking on contact forms
