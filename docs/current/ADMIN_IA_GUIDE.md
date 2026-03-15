# Admin Panel Information Architecture Guide

## Overview

This document outlines the enhanced Information Architecture (IA) of the admin panel, providing clear navigation, comprehensive documentation, and improved user experience.

## Navigation Structure

### Primary Sections

The admin panel is organized into **6 main sections**:

#### 1. 🏠 Overview (`/admin`)
- **Purpose**: Central hub with quick stats and links
- **Features**:
  - Quick stats dashboard (Total Products, Categories, Downloads, 3D Models)
  - Quick action cards to all major sections
  - Getting started guide with documentation links
  - Visual badges for new features

#### 2. 📊 Dashboards
- **Dashboard V1** (`/admin/dashboard`) - Classic analytics view
- **Dashboard V2** (`/admin/dashboard-v2`) - Enhanced with list/thumbnail toggle *(New)*

**Features**:
- Analytics overview
- Product inventory summary
- Low stock alerts
- View toggle between list and thumbnail modes
- Real-time data updates

#### 3. 📦 Inventory (`/admin/inventory`)
- **Purpose**: Product inventory management
- **Sub-sections**:
  - All Products
  - Low Stock Filter
  - Out of Stock Filter

**Features**:
- List view (table format)
- Thumbnail view (grid format)
- Search by SKU or name
- Category filtering
- Stock status filtering
- CSV export
- Direct product editing

#### 4. 🗄️ Data Management
- **Data Manager V1** (`/admin/data-management`) - Classic editor
- **Data Manager V2** (`/admin/data-management-v2`) - Enhanced editor *(New)*

**Features**:
- Product CRUD operations
- Category management
- Bulk import/export (JSON)
- SKU validation
- Image management

#### 5. 🎨 Assets
- **Downloads Manager** (`/admin/downloads`) - Customer-facing downloads
- **3D Models** (`/admin/models`) - GLB/GLTF model library
- **SKU Assets** (`/admin/sku-assets`) - SKU-based organization *(New)*

**Features**:
- File upload and organization
- Category-based organization
- SKU-based asset linking
- Metadata management
- Preview capabilities

#### 6. 📚 Documentation (`/admin/docs`)
- **Admin Guide** (`/admin/docs/guide`) - Complete user guide
- **Architecture** (`/admin/docs/architecture`) - System design docs
- **API Reference** (`/admin/docs/api`) - REST API documentation
- **Accessibility** (`/admin/docs/accessibility`) - WCAG compliance guide

**Features**:
- Tabbed interface for easy navigation
- Code examples
- Keyboard shortcuts reference
- Troubleshooting guides
- Links to technical documentation

## Site Map on About Page

The `/about` page now includes a comprehensive **Site Map** section that shows:

### 1. Main Navigation
- Home, Products, Services, About Us, Contact, Careers, Downloads

### 2. Product Categories
- All 8 product categories (Waveguides, Couplers, Filters, etc.)

### 3. Company Information
- About sections, Certifications, Quality Assurance, Timeline

### 4. Admin Dashboard
- All admin sections with badges for new features
- Requires login notice

### 5. Resources & Documentation
- API docs, guides, architecture, accessibility documentation

**Features**:
- Organized by logical sections
- Descriptive text for each page
- Visual badges for important sections
- Quick access footer with contact info
- Fully accessible with ARIA labels

## Navigation Enhancements

### Sidebar Navigation
**Location**: Left side of admin panel (desktop)

**Components**:
- `AdminNavigation.tsx` - Main navigation component
- Collapsible sections with expand/collapse
- Active page highlighting
- Badges for new features
- Help section at bottom

**Features**:
- Expandable section groups
- Current page indication with `aria-current`
- Keyboard accessible (Tab navigation)
- Descriptions in `sr-only` for screen readers
- Quick links to documentation and main site

### Breadcrumbs
**Location**: Top of each page

**Component**: `AdminBreadcrumbs.tsx`

**Features**:
- Shows current location hierarchy
- Clickable trail back to previous pages
- Home icon for root
- `aria-current="page"` for current location
- Accessible with `role="list"` and proper ARIA

### Help Panel
**Location**: `/admin/docs` page

**Component**: `AdminHelpPanel.tsx`

**Sections**:
1. **Documentation Links** - All guides with descriptions
2. **Keyboard Shortcuts** - Complete shortcut reference
3. **Quick Tips** - 6 pro tips for efficient usage
4. **Support Contact** - Email and contact form

## User Flow Examples

### Adding a New Product
```
/admin 
→ Click "Data Management" 
→ /admin/data-management-v2 
→ Click "Add Product" 
→ Fill form 
→ Save
```

### Checking Low Stock
```
/admin 
→ Click "Inventory" 
→ /admin/inventory 
→ Click "Low Stock" filter 
→ View list/thumbnail 
→ Export CSV
```

### Finding Documentation
```
/admin 
→ Sidebar: Click "Documentation" 
→ /admin/docs 
→ Select tab (Overview/Features/Tasks/Shortcuts/Help) 
→ Read guide
```

### Viewing Site Map
```
/ (Homepage) 
→ Click "About Us" 
→ /about 
→ Scroll to "Site Map" section 
→ Browse all pages
```

## Accessibility Features

All navigation components are **WCAG 2.2 Level AA compliant**:

✅ **Keyboard Navigation**
- Tab/Shift+Tab to move between elements
- Enter to activate links/buttons
- Escape to close modals

✅ **Screen Reader Support**
- ARIA landmarks (`role="navigation"`, `role="main"`)
- ARIA labels on all interactive elements
- `aria-current` for current page
- `aria-expanded` for collapsible sections
- Screen reader announcements for actions

✅ **Visual Indicators**
- 3px blue focus outlines
- Active page highlighting
- Hover states on all interactive elements
- Badges for new/important features

✅ **Responsive Design**
- Mobile-friendly sidebar (collapsible)
- Touch targets ≥44x44px
- Readable at 200% zoom

## File Structure

```
app/
├── admin/
│   ├── layout.tsx                    # Admin layout with sidebar + breadcrumbs
│   ├── page.tsx                      # Admin home with quick stats
│   ├── docs/
│   │   ├── page.tsx                  # Documentation hub
│   │   ├── guide/page.tsx            # User guide (tabbed)
│   │   ├── architecture/page.tsx     # Architecture docs
│   │   ├── api/page.tsx              # API reference
│   │   └── accessibility/page.tsx    # Accessibility guide
│   ├── dashboard/
│   ├── dashboard-v2/
│   ├── inventory/
│   ├── data-management/
│   └── ...
├── about/
│   └── page.tsx                      # About page with Site Map
└── ...

src/components/
├── admin/
│   ├── AdminNavigation.tsx          # Sidebar navigation
│   ├── AdminBreadcrumbs.tsx         # Breadcrumb trail
│   └── AdminHelpPanel.tsx           # Help resources
└── sitemap/
    └── SiteMap.tsx                  # Site map component
```

## Benefits of New IA

### For Users
- ✅ Clear navigation hierarchy
- ✅ Easy to find any feature
- ✅ Breadcrumbs show current location
- ✅ Comprehensive documentation
- ✅ Site map shows all pages
- ✅ Help always accessible

### For Developers
- ✅ Organized file structure
- ✅ Reusable components
- ✅ Clear separation of concerns
- ✅ Well-documented code
- ✅ Accessible by default

### For SEO & Accessibility
- ✅ Semantic HTML structure
- ✅ ARIA landmarks throughout
- ✅ Site map for crawlers
- ✅ WCAG 2.2 Level AA compliant
- ✅ Keyboard navigable

## Quick Reference

### Admin Home
- **URL**: `/admin`
- **Purpose**: Central hub
- **Key Feature**: Quick stats + action cards

### Documentation Hub
- **URL**: `/admin/docs`
- **Purpose**: All guides and help
- **Key Feature**: Tabbed interface

### Site Map
- **URL**: `/about` (scroll to Site Map section)
- **Purpose**: Complete page index
- **Key Feature**: Organized by section

### Sidebar Navigation
- **Location**: Left side (desktop)
- **Purpose**: Main navigation
- **Key Feature**: Collapsible sections

### Breadcrumbs
- **Location**: Top of each page
- **Purpose**: Show location
- **Key Feature**: Clickable trail

## Maintenance

### Adding New Pages
1. Add route to `src/components/admin/AdminNavigation.tsx`
2. Add breadcrumb label to `src/components/admin/AdminBreadcrumbs.tsx`
3. Add to site map in `src/components/sitemap/SiteMap.tsx`
4. Update relevant documentation

### Updating Navigation
- **Sidebar**: Edit `navigationItems` array in `AdminNavigation.tsx`
- **Breadcrumbs**: Edit `routeLabels` object in `AdminBreadcrumbs.tsx`
- **Site Map**: Edit `siteSections` array in `SiteMap.tsx`

### Documentation Updates
- User guides: `/app/admin/docs/guide/page.tsx`
- Architecture: `/app/admin/docs/architecture/page.tsx`
- API: `/app/admin/docs/api/page.tsx`
- Accessibility: `/app/admin/docs/accessibility/page.tsx`

## Version History

**v2.0 (January 2026)**
- ✨ Enhanced Information Architecture
- 📚 Comprehensive documentation hub
- 🗺️ Site map on About page
- 🧭 Sidebar navigation with collapsible sections
- 🍞 Breadcrumb navigation
- ❓ Help panel with shortcuts and tips
- ♿ Full WCAG 2.2 Level AA accessibility

---

**Last Updated**: January 2026  
**Version**: 2.0  
**Maintained By**: UBS Development Team
