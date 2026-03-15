# Information Architecture for UX
## Unique Broadband Systems E-Commerce Platform

**Document Version:** 1.0  
**Date:** January 26, 2026  
**Author:** UX Architecture Team

---

## Table of Contents

1. [Overview](#overview)
2. [User Personas & Journeys](#user-personas--journeys)
3. [Site Structure Map](#site-structure-map)
4. [Navigation Patterns](#navigation-patterns)
5. [User Flows](#user-flows)
6. [Content Taxonomy](#content-taxonomy)
7. [Search & Filter Strategy](#search--filter-strategy)
8. [Accessibility Features](#accessibility-features)
9. [Responsive Design](#responsive-design)
10. [Design Principles](#design-principles)
11. [Performance Considerations](#performance-considerations)
12. [Analytics & Metrics](#analytics--metrics)

---

## Overview

This website serves two distinct user groups with separate experiences:

### Target Audiences
1. **Customers** - Browse products, make purchases, access resources
2. **Administrators** - Manage content, inventory, orders, and settings

### Technology Foundation
- **Framework**: Next.js 14+ (App Router with SSR)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + Material Design 3
- **3D Graphics**: React Three Fiber + Three.js
- **State Management**: React Query + Context API
- **Data Storage**: JSON files (scalable to database)

### Core Design Principles
1. **Single Source of Truth** - All content managed via unified configuration
2. **Real-time Updates** - Admin changes immediately reflect on frontend
3. **Separation of Concerns** - Clear boundaries between admin, API, and frontend
4. **Accessibility First** - WCAG 2.2 Level AA compliant
5. **Performance Optimized** - Fast load times, smooth interactions

---

## User Personas & Journeys

### Primary Personas

#### Persona 1: Enterprise Buyer (Customer)
**Demographics:**
- Age: 35-55
- Role: IT Manager, Network Administrator
- Tech Savviness: High

**Goals:**
- Find enterprise-grade networking equipment
- Compare technical specifications
- Make bulk purchases efficiently

**Needs:**
- Detailed product specifications
- 3D model visualization
- Technical documentation downloads
- Bulk ordering capabilities
- Quick reordering

**Pain Points:**
- Too many product options without clear differentiation
- Lack of technical details
- Complicated checkout process
- Poor mobile experience

**User Journey:**
```
1. Homepage → Featured products catch attention
2. Products Page → Filter by category (e.g., "Routers")
3. Product Grid → Review multiple options with 3D badges
4. Product Detail → Examine 3D model, read specs
5. Add to Cart → Continue shopping or checkout
6. Checkout → Quick form fill, order confirmation
7. Follow-up → Download invoice, track order
```

---

#### Persona 2: Technical Researcher (Customer)
**Demographics:**
- Age: 28-45
- Role: Systems Engineer, Technical Consultant
- Tech Savviness: Expert

**Goals:**
- Research detailed product specifications
- Download technical datasheets
- Compare multiple products
- Contact sales for custom solutions

**Needs:**
- Comprehensive technical documentation
- Specification comparison tools
- CAD files and 3D models
- Direct contact with technical sales

**Pain Points:**
- Missing technical specifications
- No comparison functionality
- Difficult to find downloads
- Generic sales contacts

**User Journey:**
```
1. Direct to Products → Using search or category
2. Filter/Sort → By technical specs (speed, ports, etc.)
3. Multiple Product Details → Open in tabs
4. Download Datasheets → Save for offline review
5. Contact Form → Specific technical questions
6. Follow-up → Sales team engagement
```

---

#### Persona 3: Admin Manager (Administrator)
**Demographics:**
- Age: 30-50
- Role: E-commerce Manager, Operations Manager
- Tech Savviness: Medium to High

**Goals:**
- Update product catalog efficiently
- Manage inventory and orders
- Generate reports and analytics
- Maintain site content

**Needs:**
- Bulk product import/export
- Visual inventory management
- Real-time order notifications
- Easy content updates
- Clear error messages

**Pain Points:**
- Time-consuming manual data entry
- Difficult to find specific products
- Poor mobile admin experience
- Unclear error messages

**User Journey:**
```
1. Login → Secure authentication
2. Dashboard → Overview of key metrics
3. Data Management → Bulk CSV import
4. Inventory → Quick stock updates
5. Settings → Configure site preferences
6. Logout → Secure session end
```

---

## Site Structure Map

### Main Website (Customer-Facing)

```
🏠 Homepage (/)
   │
   ├── Hero Section
   │   ├── Main headline with CTA
   │   ├── Featured product carousel
   │   └── Search bar
   │
   ├── Product Categories
   │   ├── Grid of 6-8 main categories
   │   ├── Category images and icons
   │   └── Quick links to category pages
   │
   ├── Featured Products
   │   ├── Top-selling items
   │   ├── New arrivals
   │   └── 3D model previews
   │
   ├── About Preview
   │   ├── Company mission
   │   ├── Key statistics
   │   └── CTA to About page
   │
   ├── Client Logos
   │   ├── Trusted brand logos
   │   └── Testimonials carousel
   │
   └── Newsletter Signup
       └── Email capture form

📦 Products (/products)
   │
   ├── Page Header
   │   ├── Title and breadcrumbs
   │   └── View toggle (Grid/List)
   │
   ├── Sidebar Filters (Desktop) / Filter Drawer (Mobile)
   │   ├── Category & Subcategory
   │   ├── Price range slider
   │   ├── Brand checkboxes
   │   ├── Stock availability
   │   ├── Has 3D model toggle
   │   └── Feature filters (ports, speed, etc.)
   │
   ├── Toolbar
   │   ├── Search bar with autocomplete
   │   ├── Sort dropdown
   │   ├── Results count
   │   └── Clear filters button
   │
   ├── Product Grid/List
   │   ├── Product cards (4 columns on desktop)
   │   │   ├── Product image (hover preload)
   │   │   ├── 3D badge (if available)
   │   │   ├── Product name and SKU
   │   │   ├── Category tag
   │   │   ├── Price
   │   │   ├── Stock status
   │   │   ├── Quick view button
   │   │   └── Add to cart button
   │   └── Loading skeletons
   │
   └── Pagination
       ├── Page numbers
       ├── Previous/Next buttons
       └── Results per page selector

📦 Category Page (/products/[category])
   │
   ├── Category Header
   │   ├── Category name and icon
   │   ├── Description
   │   └── Image banner
   │
   ├── Subcategory Tabs
   │   ├── All products in category
   │   └── Filtered by subcategory
   │
   └── [Same product grid structure as above]

🔍 Product Detail (/inventory/[sku])
   │
   ├── Breadcrumbs
   │   └── Home > Category > Subcategory > Product
   │
   ├── Main Content (2-column layout on desktop)
   │   │
   │   ├── LEFT: Visual Gallery
   │   │   ├── Tab Navigation
   │   │   │   ├── 3D Model (if available)
   │   │   │   └── Images
   │   │   │
   │   │   ├── 3D Model Viewer
   │   │   │   ├── Three.js canvas
   │   │   │   ├── Orbit controls
   │   │   │   ├── Zoom controls
   │   │   │   ├── Reset button
   │   │   │   └── Fullscreen toggle
   │   │   │
   │   │   └── Image Gallery
   │   │       ├── Main image
   │   │       ├── Thumbnail navigation
   │   │       └── Lightbox view
   │   │
   │   └── RIGHT: Product Information
   │       │
   │       ├── Header Section
   │       │   ├── Product name
   │       │   ├── SKU number
   │       │   ├── Category badge
   │       │   ├── Stock status (In Stock/Low Stock/Out of Stock)
   │       │   └── Social share buttons
   │       │
   │       ├── Pricing Section
   │       │   ├── Current price
   │       │   ├── Original price (if discounted)
   │       │   ├── Discount percentage
   │       │   └── Bulk pricing table
   │       │
   │       ├── Short Description
   │       │   └── 2-3 sentence summary
   │       │
   │       ├── Action Buttons
   │       │   ├── Quantity selector
   │       │   ├── Add to Cart (primary)
   │       │   ├── Request Quote (secondary)
   │       │   └── Add to Wishlist (icon button)
   │       │
   │       ├── Delivery Information
   │       │   ├── Estimated delivery time
   │       │   ├── Shipping cost
   │       │   └── Availability by location
   │       │
   │       └── Trust Signals
   │           ├── Warranty information
   │           ├── Return policy
   │           └── Secure payment icons
   │
   ├── Tabbed Content (Full width)
   │   │
   │   ├── Description Tab
   │   │   ├── Detailed product description
   │   │   ├── Key features list
   │   │   └── Use cases
   │   │
   │   ├── Specifications Tab
   │   │   ├── Technical specifications table
   │   │   ├── Dimensions and weight
   │   │   └── Compatibility information
   │   │
   │   ├── Downloads Tab
   │   │   ├── Product datasheet (PDF)
   │   │   ├── Installation guide
   │   │   ├── User manual
   │   │   ├── CAD files
   │   │   └── Firmware updates
   │   │
   │   └── Reviews Tab
   │       ├── Average rating
   │       ├── Rating distribution
   │       ├── Customer reviews list
   │       └── Write a review CTA
   │
   └── Related Products Section
       ├── Section title
       ├── Horizontal scroll of product cards
       └── View all in category link

🛒 Shopping Cart (Drawer/Modal)
   │
   ├── Header
   │   ├── "Shopping Cart" title
   │   ├── Item count
   │   └── Close button
   │
   ├── Cart Items List
   │   ├── Product item
   │   │   ├── Product image
   │   │   ├── Product name and SKU
   │   │   ├── Unit price
   │   │   ├── Quantity controls (+/-)
   │   │   ├── Subtotal
   │   │   └── Remove button
   │   └── Empty state (if no items)
   │
   ├── Cart Summary
   │   ├── Subtotal
   │   ├── Estimated tax
   │   ├── Shipping (calculated at checkout)
   │   └── Total
   │
   ├── Promo Code Input
   │   ├── Input field
   │   └── Apply button
   │
   └── Action Buttons
       ├── Continue Shopping (secondary)
       └── Proceed to Checkout (primary)

📋 Checkout (/checkout)
   │
   ├── Progress Indicator
   │   ├── Step 1: Contact Information
   │   ├── Step 2: Shipping Address
   │   ├── Step 3: Payment
   │   └── Step 4: Review & Confirm
   │
   ├── Form Sections
   │   ├── Contact Information
   │   │   ├── Email
   │   │   ├── Phone
   │   │   └── Company name (optional)
   │   │
   │   ├── Shipping Address
   │   │   ├── Name
   │   │   ├── Address line 1 & 2
   │   │   ├── City, State, ZIP
   │   │   └── Country selector
   │   │
   │   ├── Billing Address
   │   │   ├── Same as shipping checkbox
   │   │   └── [Same fields as shipping if different]
   │   │
   │   └── Payment Method
   │       ├── Credit/Debit card
   │       ├── PayPal
   │       ├── Bank transfer
   │       └── Purchase order
   │
   ├── Order Summary (Sidebar)
   │   ├── Items in cart
   │   ├── Subtotal
   │   ├── Tax
   │   ├── Shipping
   │   └── Total
   │
   └── Final Actions
       ├── Terms & conditions checkbox
       ├── Marketing opt-in checkbox
       └── Place Order button

📋 Order Confirmation (/orders/confirmation)
   │
   ├── Success Message
   │   ├── Check mark icon
   │   ├── "Order Confirmed" headline
   │   └── Order number
   │
   ├── Order Summary
   │   ├── Order number and date
   │   ├── Items ordered (with images)
   │   ├── Shipping address
   │   ├── Payment method
   │   └── Total amount
   │
   ├── Next Steps
   │   ├── Estimated delivery date
   │   ├── Tracking information (when available)
   │   └── Support contact
   │
   └── Action Links
       ├── Download invoice
       ├── Track order
       ├── Contact support
       └── Continue shopping

ℹ️ About (/about)
   │
   ├── Hero Section
   │   ├── Company tagline
   │   └── Header image
   │
   ├── Company Story
   │   ├── History timeline
   │   ├── Mission statement
   │   └── Vision and values
   │
   ├── Key Statistics
   │   ├── Years in business
   │   ├── Products offered
   │   ├── Customers served
   │   └── Countries reached
   │
   ├── Certifications & Awards
   │   ├── ISO certifications
   │   ├── Industry awards
   │   └── Partner badges
   │
   ├── Team Section
   │   ├── Leadership team
   │   ├── Key personnel
   │   └── Department overview
   │
   └── Call-to-Action
       ├── Contact us
       └── View careers

📞 Contact (/contact)
   │
   ├── Contact Form
   │   ├── Name and email
   │   ├── Phone number
   │   ├── Company name
   │   ├── Subject dropdown
   │   ├── Message textarea
   │   └── Submit button
   │
   ├── Contact Information
   │   ├── Office addresses
   │   ├── Phone numbers
   │   ├── Email addresses
   │   └── Business hours
   │
   ├── Interactive Map
   │   └── Office locations pinned
   │
   └── FAQ Section
       └── Common questions

💼 Services (/services)
   │
   ├── Service Offerings
   │   ├── Network design
   │   ├── Installation
   │   ├── Maintenance
   │   └── Consulting
   │
   ├── Industry Solutions
   │   ├── Enterprise
   │   ├── Education
   │   ├── Healthcare
   │   └── Government
   │
   └── Support Options
       ├── 24/7 technical support
       ├── On-site service
       └── Remote assistance

💼 Careers (/careers)
   │
   ├── Career Opportunities
   │   ├── Open positions list
   │   ├── Department filters
   │   └── Location filters
   │
   ├── Company Culture
   │   ├── Work environment
   │   ├── Employee testimonials
   │   └── Office photos
   │
   └── Benefits & Perks
       ├── Compensation
       ├── Health insurance
       ├── Professional development
       └── Work-life balance

📥 Public Downloads (/downloads)
   │
   ├── Category Tabs
   │   ├── Product Catalogs
   │   ├── Technical Documentation
   │   ├── Case Studies
   │   └── Certifications
   │
   ├── Download Cards
   │   ├── File name and type
   │   ├── Description
   │   ├── File size
   │   ├── Download count
   │   └── Download button
   │
   └── Search & Filter
       ├── Search bar
       └── Category filter
```

---

### Admin Panel (Material Design 3)

```
🔐 Admin Login (/admin/login)
   │
   ├── Header Section
   │   ├── Logo/Icon (Lock symbol)
   │   ├── "Admin Panel" title
   │   └── Subtitle: "Sign in to access"
   │
   ├── Login Form
   │   ├── Email input (with icon)
   │   ├── Password input (with icon)
   │   ├── Remember me checkbox
   │   └── Sign in button
   │
   ├── Error Messages
   │   └── Alert component for errors
   │
   └── Footer
       ├── Development mode notice
       └── Protected notice

🏠 Admin Overview (/admin)
   │
   ├── Page Header
   │   ├── "Admin Dashboard" title
   │   └── "Manage your content" subtitle
   │
   ├── Quick Stats Cards (4-column grid)
   │   ├── Total Products
   │   │   ├── Count: 500+
   │   │   ├── Icon: Package
   │   │   └── Growth: +12% this month
   │   │
   │   ├── Categories
   │   │   ├── Count: 8
   │   │   ├── Icon: Database
   │   │   └── Status: Stable
   │   │
   │   ├── Downloads
   │   │   ├── Count: 150+
   │   │   ├── Icon: Download
   │   │   └── Growth: +8% this month
   │   │
   │   └── 3D Models
   │       ├── Count: 75+
   │       ├── Icon: Box
   │       └── Growth: +15% this month
   │
   ├── Quick Action Cards (3-column grid)
   │   │
   │   ├── Dashboard Card
   │   │   ├── Icon: LayoutDashboard
   │   │   ├── Title: "Dashboard"
   │   │   ├── Description: "View analytics"
   │   │   └── Link: /admin/dashboard
   │   │
   │   ├── Inventory Card
   │   │   ├── Icon: Package
   │   │   ├── Title: "Inventory"
   │   │   ├── Description: "Manage products"
   │   │   └── Link: /admin/inventory
   │   │
   │   ├── Data Management Card
   │   │   ├── Icon: Database
   │   │   ├── Title: "Data Management"
   │   │   ├── Description: "Edit products"
   │   │   └── Link: /admin/data-management
   │   │
   │   ├── 3D Models Card
   │   │   ├── Icon: Box
   │   │   ├── Title: "3D Models"
   │   │   ├── Description: "Model generator"
   │   │   └── Link: /admin/models
   │   │
   │   ├── Downloads Card
   │   │   ├── Icon: Download
   │   │   ├── Title: "Downloads"
   │   │   ├── Description: "Customer downloads"
   │   │   └── Link: /admin/downloads
   │   │
   │   └── Settings Card
   │       ├── Icon: Settings
   │       ├── Title: "Settings"
   │       ├── Description: "Configure site"
   │       └── Link: /admin/settings
   │
   └── Getting Started Section
       ├── Documentation link card
       │   ├── Icon: Book
       │   ├── Title: "Read the Documentation"
       │   ├── Description: "Complete guides"
       │   └── Arrow icon
       │
       └── Dashboard link card
           ├── Icon: BarChart
           ├── Title: "View Dashboard"
           ├── Description: "Analytics overview"
           └── Arrow icon

📊 Dashboard (/admin/dashboard)
   │
   ├── Page Header
   │   ├── Title: "Dashboard"
   │   └── Subtitle: "Analytics and metrics"
   │
   ├── View Toggle
   │   ├── List view button
   │   └── Thumbnail view button
   │
   ├── Stats Overview
   │   ├── Total revenue card
   │   ├── Orders today card
   │   ├── Active products card
   │   └── Low stock alerts card
   │
   ├── Charts Section
   │   ├── Sales chart (line graph)
   │   ├── Category distribution (pie chart)
   │   └── Product performance (bar chart)
   │
   └── Recent Activity
       ├── Latest orders
       ├── Recent product updates
       └── Stock alerts

📦 Inventory (/admin/inventory)
   │
   ├── Page Header
   │   ├── Title: "Inventory"
   │   └── Actions: Add product, Export CSV
   │
   ├── Filters & Search
   │   ├── Search bar
   │   ├── Category filter
   │   ├── Stock status filter
   │   └── Sort options
   │
   ├── Products Table
   │   ├── Columns:
   │   │   ├── Checkbox (bulk select)
   │   │   ├── Image thumbnail
   │   │   ├── Name & SKU
   │   │   ├── Category
   │   │   ├── Price
   │   │   ├── Stock
   │   │   ├── Status
   │   │   └── Actions (Edit/Delete)
   │   │
   │   ├── Table features:
   │   │   ├── Sortable columns
   │   │   ├── Inline editing
   │   │   ├── Row selection
   │   │   └── Pagination
   │   │
   │   └── Bulk Actions Bar
   │       ├── Selected count
   │       ├── Delete selected
   │       ├── Export selected
   │       └── Update status
   │
   └── Empty State
       ├── Illustration
       ├── "No products found"
       └── Add product CTA

🗄️ Data Management (/admin/data-management)
   │
   ├── Page Header
   │   ├── Title: "Data Management"
   │   ├── Description: "Products, categories, content"
   │   └── Regenerate Manifest button
   │
   ├── Stats Cards (3-column)
   │   ├── Total Products
   │   ├── Total Categories
   │   └── Products with 3D
   │
   ├── Tab Navigation
   │   ├── CSV Import (Products)
   │   ├── CSV Import (Categories)
   │   └── JSON Tree Manager
   │
   ├── CSV Import Tab
   │   │
   │   ├── Instructions
   │   │   ├── Download template link
   │   │   ├── Format guidelines
   │   │   └── Sample data
   │   │
   │   ├── Upload Area
   │   │   ├── Drag & drop zone
   │   │   ├── Browse files button
   │   │   └── File requirements
   │   │
   │   ├── Validation Results
   │   │   ├── Success count
   │   │   ├── Error list with line numbers
   │   │   └── Warning messages
   │   │
   │   └── Import Actions
   │       ├── Preview button
   │       ├── Cancel button
   │       └── Confirm import button
   │
   └── JSON Tree Manager Tab
       │
       ├── View Toggle
       │   ├── Tree view button
       │   └── JSON view button
       │
       ├── Tree View
       │   ├── Collapsible categories
       │   ├── Product nodes
       │   ├── Edit icon buttons
       │   ├── Delete icon buttons
       │   └── Add buttons
       │
       ├── JSON Editor
       │   ├── Syntax highlighting
       │   ├── Line numbers
       │   ├── Search & replace
       │   └── Validation
       │
       └── Actions
           ├── Save changes
           ├── Discard changes
           └── Download JSON

📥 Downloads Manager (/admin/downloads) ⭐ NEW
   │
   ├── Page Header
   │   ├── Title: "Downloads Manager"
   │   ├── Description: "Manage customer downloads"
   │   └── Upload File button
   │
   ├── Stats Cards (3-column)
   │   ├── Total Files
   │   │   ├── Count
   │   │   └── "Active downloads"
   │   │
   │   ├── Total Downloads
   │   │   ├── Count
   │   │   └── "All time"
   │   │
   │   └── Storage Used
   │       ├── Size: 9.5 MB
   │       └── "of unlimited"
   │
   ├── Search Bar
   │   ├── Search icon
   │   └── Placeholder: "Search by name, description, category"
   │
   ├── Downloads Table
   │   ├── Columns:
   │   │   ├── File (icon, name, description, filename)
   │   │   ├── Category (badge)
   │   │   ├── Size
   │   │   ├── Downloads count
   │   │   ├── Upload Date
   │   │   └── Actions (Download/Edit/Delete)
   │   │
   │   └── Features:
   │       ├── Sortable columns
   │       ├── Category badges
   │       ├── File type icons
   │       └── Pagination
   │
   └── Upload Dialog
       ├── File Name input
       ├── Description textarea
       ├── Category input
       ├── File upload input
       └── Upload button

⚙️ Settings (/admin/settings) ⭐ NEW
   │
   ├── Page Header
   │   ├── Title: "Settings"
   │   ├── Description: "Configure site settings"
   │   └── Save Changes button
   │
   ├── Success Alert (when saved)
   │   └── "Settings saved successfully"
   │
   ├── Tab Navigation (6 tabs)
   │   ├── General
   │   ├── Appearance
   │   ├── Notifications
   │   ├── Security
   │   ├── Email
   │   └── Advanced
   │
   ├── General Tab
   │   │
   │   ├── Site Information Card
   │   │   ├── Site Name input
   │   │   ├── Site URL input
   │   │   ├── Site Description textarea
   │   │   └── Contact Email input
   │   │
   │   └── Business Settings Card
   │       ├── Company Name input
   │       ├── Phone Number input
   │       └── Business Address textarea
   │
   ├── Appearance Tab
   │   │
   │   ├── Theme Settings Card
   │   │   ├── Enable Dark Mode toggle
   │   │   ├── Show 3D Models toggle
   │   │   └── Primary Color picker
   │   │
   │   └── Layout Settings Card
   │       ├── Sticky Header toggle
   │       └── Show Breadcrumbs toggle
   │
   ├── Notifications Tab
   │   │
   │   ├── Email Notifications Card
   │   │   ├── New Orders toggle
   │   │   ├── Low Stock Alerts toggle
   │   │   └── Contact Form Submissions toggle
   │   │
   │   └── System Notifications Card
   │       ├── System Updates toggle
   │       └── Security Alerts toggle
   │
   ├── Security Tab
   │   │
   │   ├── Authentication Card
   │   │   ├── Current Password input
   │   │   ├── New Password input
   │   │   ├── Confirm Password input
   │   │   └── Update Password button
   │   │
   │   └── Security Options Card
   │       ├── Two-Factor Authentication toggle
   │       └── Session Timeout toggle
   │
   ├── Email Tab
   │   │
   │   └── SMTP Configuration Card
   │       ├── SMTP Host input
   │       ├── SMTP Port input
   │       ├── Encryption input
   │       ├── Username input
   │       ├── Password input
   │       └── Test Connection button
   │
   └── Advanced Tab
       │
       ├── Performance Card
       │   ├── Enable Caching toggle
       │   ├── Image Optimization toggle
       │   └── Lazy Loading toggle
       │
       └── Database Card
           ├── Automatic Backups toggle
           ├── Backup Now button
           └── Optimize Database button

📂 SKU Assets (/admin/sku-assets) ⭐ NEW
   │
   ├── Page Header
   │   ├── Title: "SKU Assets"
   │   ├── Description: "SKU-based organization"
   │   └── Upload Assets button
   │
   ├── Stats Cards (4-column)
   │   ├── Total SKUs
   │   ├── Total Assets
   │   ├── Images count
   │   └── Storage Used
   │
   ├── Tab Navigation
   │   ├── By SKU Folder tab
   │   └── All Assets tab
   │
   ├── By SKU Folder Tab
   │   │
   │   ├── SKU Folders Grid (3-column)
   │   │   ├── Folder Card
   │   │   │   ├── Folder icon
   │   │   │   ├── SKU number
   │   │   │   ├── Product name
   │   │   │   ├── Asset count
   │   │   │   └── SKU badge
   │   │   └── [Repeated for each SKU]
   │   │
   │   └── Selected SKU Assets (when folder clicked)
   │       ├── Header with Clear Filter button
   │       └── Assets Table
   │           ├── Columns:
   │           │   ├── File (icon + name)
   │           │   ├── Type (badge)
   │           │   ├── Size
   │           │   ├── Upload Date
   │           │   └── Actions (View/Download/Delete)
   │           └── Features:
   │               ├── File type icons
   │               ├── Type badges
   │               └── Action buttons
   │
   └── All Assets Tab
       │
       ├── Search Bar
       │   └── "Search assets by name or SKU..."
       │
       └── Complete Assets Table
           ├── Columns:
           │   ├── File (icon + name)
           │   ├── SKU (badge)
           │   ├── Type (badge)
           │   ├── Size
           │   ├── Upload Date
           │   └── Actions (View/Download/Delete)
           │
           └── Features:
               ├── Search filtering
               ├── Type color coding
               └── Pagination

🎨 3D Models (/admin/models)
   │
   ├── Loading State
   │   ├── Spinner
   │   └── "Loading 3D Model Generator..."
   │
   └── Model Generator Component
       ├── Upload area
       ├── Model preview
       ├── Controls
       └── Export options

📚 Documentation (/admin/docs)
   │
   ├── Documentation Hub
   │   ├── Title: "Documentation"
   │   └── Description: "Complete guides"
   │
   ├── Documentation Cards
   │   ├── System Architecture card
   │   ├── First Guide card
   │   └── Implementation Guide card
   │
   └── Sub-pages:
       ├── /admin/docs/guide
       │   └── Admin usage guide
       │
       ├── /admin/docs/architecture
       │   └── System architecture details
       │
       ├── /admin/docs/api
       │   └── API reference documentation
       │
       └── /admin/docs/accessibility
           └── WCAG compliance guide
```

---

## Navigation Patterns

### Main Website Navigation

#### Desktop Header (Horizontal Navigation)
```
┌────────────────────────────────────────────────────────────┐
│  [Logo]    Products   Services   About   Contact   [Cart]  │
└────────────────────────────────────────────────────────────┘
```

**Components:**
- **Logo**: Clickable, returns to homepage
- **Products**: Dropdown mega menu with categories
- **Services**: Single page link
- **About**: Single page link
- **Contact**: Single page link
- **Cart Icon**: Badge with item count, opens cart drawer

**States:**
- Active page: Underline or color highlight
- Hover: Subtle background color
- Focus: Visible outline (accessibility)

---

#### Mobile Navigation
```
┌────────────────────────────────────────┐
│  [☰]  [Logo]              [Cart]      │
└────────────────────────────────────────┘

[When hamburger clicked:]
┌────────────────────────────────────────┐
│  ← Close                               │
│  ────────────────────────────────────  │
│  🏠 Home                               │
│  📦 Products                ›          │
│  💼 Services                           │
│  ℹ️ About                              │
│  📞 Contact                            │
│  ────────────────────────────────────  │
│  🔐 Admin Login                        │
└────────────────────────────────────────┘
```

**Behavior:**
- Slide-in from left
- Overlay on content
- Close on outside click
- Smooth animation (300ms)

---

#### Footer Navigation
```
┌──────────────────────────────────────────────────────────┐
│  Company              Products          Support           │
│  ───────              ────────          ───────           │
│  About Us             All Products      Contact Us        │
│  Careers              Categories        Help Center       │
│  Press                New Arrivals      Shipping Info     │
│  Partners             Featured          Returns           │
│                                                            │
│  Legal                Connect                             │
│  ─────                ───────                             │
│  Privacy Policy       [LinkedIn]                          │
│  Terms of Service     [Twitter]                           │
│  Sitemap              [Facebook]                          │
│                       [YouTube]                            │
│  ──────────────────────────────────────────────────────── │
│  © 2026 Unique Broadband Systems. All rights reserved.   │
│  [Payment Icons: Visa, MC, PayPal, etc.]                 │
└──────────────────────────────────────────────────────────┘
```

---

### Admin Panel Navigation (Material Design 3)

#### Desktop: Sidebar Navigation Rail
```
┌──────┬────────────────────────────────────────────────────┐
│      │  Unique Broadband | Admin Panel                   │
├──────┼────────────────────────────────────────────────────┤
│ 🏠   │                                                    │
│ Home │                                                    │
│      │                                                    │
│ 📊   │             MAIN CONTENT AREA                     │
│ Dash │                                                    │
│      │                                                    │
│ 📦   │                                                    │
│ Inv  │                                                    │
│      │                                                    │
│ 🗄️    │                                                    │
│ Data │                                                    │
│      │                                                    │
│ 📂   │                                                    │
│ SKU  │                                                    │
│      │                                                    │
│ 📥   │                                                    │
│ Down │                                                    │
│      │                                                    │
│ ⚙️    │                                                    │
│ Set  │                                                    │
│      │                                                    │
│ 📚   │                                                    │
│ Docs │                                                    │
│      │                                                    │
│ ─────│                                                    │
│ ❓   │                                                    │
│ Help │                                                    │
│      │                                                    │
│ 🏠   │                                                    │
│ Site │                                                    │
└──────┴────────────────────────────────────────────────────┘
```

**Features:**
- **Fixed position**: Stays visible on scroll
- **Collapsible**: Can expand to show labels
- **Active state**: Blue background for current page
- **Tooltips**: Show on hover when collapsed
- **Responsive**: Auto-collapses on smaller screens

---

#### Mobile: Bottom Navigation + Hamburger
```
Top Bar:
┌────────────────────────────────────────┐
│  [☰]  Admin Panel            [Profile] │
└────────────────────────────────────────┘

Content Area:
┌────────────────────────────────────────┐
│                                        │
│                                        │
│          MAIN CONTENT                  │
│                                        │
│                                        │
└────────────────────────────────────────┘

Bottom Navigation:
┌────────────────────────────────────────┐
│  [📊]    [📦]    [⚙️]    [•••]         │
│  Dash    Inv     Set     More          │
└────────────────────────────────────────┘
```

**Behavior:**
- **Hamburger**: Opens full navigation drawer
- **Bottom Nav**: 4 most-used sections
- **More**: Opens remaining sections
- **Active State**: Bold icon + label

---

#### Breadcrumbs (Both Admin & Main Site)
```
Home > Admin > Documentation > Architecture
```

**Features:**
- Shows hierarchical location
- Each segment is clickable
- Current page is not a link
- Separator: › or /
- Responsive: Truncates on mobile

---

## User Flows

### Flow 1: Product Discovery & Purchase (Customer)

```
START: User lands on homepage
   │
   ├─→ Scenario A: Browse by Category
   │   ├─→ Click category card on homepage
   │   ├─→ View category page with filters
   │   ├─→ Apply filters (price, brand, features)
   │   └─→ [Continue to product selection]
   │
   ├─→ Scenario B: Search for Specific Product
   │   ├─→ Use search bar in header
   │   ├─→ See autocomplete suggestions
   │   ├─→ Click suggestion or press Enter
   │   └─→ [Continue to product selection]
   │
   └─→ Scenario C: Featured Product
       ├─→ Scroll to featured products section
       ├─→ Click on featured product card
       └─→ [Continue to product detail]

[Product Selection]
   │
   ├─→ View product card
   │   ├─→ Hover to see 3D preview (if available)
   │   ├─→ Click "Quick View" for modal preview
   │   │   ├─→ Review basic info in modal
   │   │   ├─→ Add to cart from modal
   │   │   └─→ Or close and continue browsing
   │   │
   │   └─→ Or click product card for full detail page

[Product Detail Page]
   │
   ├─→ Review visual content
   │   ├─→ View 3D model (rotate, zoom)
   │   ├─→ Browse image gallery
   │   └─→ Watch product video (if available)
   │
   ├─→ Read product information
   │   ├─→ Description tab
   │   ├─→ Specifications tab
   │   ├─→ Reviews tab
   │   └─→ Downloads tab
   │
   ├─→ Check availability & pricing
   │   ├─→ Stock status
   │   ├─→ Current price
   │   ├─→ Bulk pricing table
   │   └─→ Delivery estimate
   │
   └─→ Make decision
       ├─→ Download datasheet for later
       ├─→ Add to wishlist
       ├─→ Request quote (for bulk)
       └─→ Add to cart

[Shopping Cart]
   │
   ├─→ Cart drawer opens automatically
   │   ├─→ Review items
   │   ├─→ Update quantities
   │   ├─→ Remove items if needed
   │   └─→ See running total
   │
   └─→ Choose action
       ├─→ Continue shopping (close drawer)
       ├─→ Or proceed to checkout

[Checkout Process]
   │
   ├─→ Step 1: Contact Information
   │   ├─→ Enter/verify email
   │   ├─→ Enter phone number
   │   └─→ Continue to shipping
   │
   ├─→ Step 2: Shipping Address
   │   ├─→ Enter address details
   │   ├─→ Select shipping method
   │   └─→ Continue to payment
   │
   ├─→ Step 3: Payment
   │   ├─→ Select payment method
   │   ├─→ Enter payment details
   │   ├─→ Apply promo code (optional)
   │   └─→ Review order
   │
   └─→ Step 4: Confirm & Place Order
       ├─→ Review all details
       ├─→ Accept terms & conditions
       └─→ Click "Place Order"

[Order Confirmation]
   │
   ├─→ View success message
   │   ├─→ Order number displayed
   │   └─→ Confirmation email sent
   │
   ├─→ Download invoice
   ├─→ Track order (if shipped)
   ├─→ Continue shopping
   │
   └─→ END: Order successfully placed

EXIT POINTS (where user might leave):
- Homepage: User doesn't find what they need
- Product listing: Too many/few results, confusing filters
- Product detail: Missing information, out of stock
- Cart: Unexpected costs (shipping, tax)
- Checkout: Complicated form, limited payment options
```

---

### Flow 2: Bulk Product Import (Admin)

```
START: Admin logs into system
   │
   ├─→ Enter credentials on login page
   ├─→ Authenticate (session created)
   └─→ Redirect to admin overview

[Admin Overview]
   │
   ├─→ View dashboard stats
   ├─→ Click "Data Management" card
   └─→ Navigate to data management page

[Data Management Page]
   │
   ├─→ View current stats
   │   ├─→ Total products: 500+
   │   ├─→ Total categories: 8
   │   └─→ Products with 3D: 75+
   │
   └─→ Select "CSV Import (Products)" tab

[CSV Import Tab]
   │
   ├─→ OPTION A: Download Template
   │   ├─→ Click "Download Template" button
   │   ├─→ Open CSV template in Excel/Sheets
   │   ├─→ View sample data and column headers
   │   ├─→ Fill in product data
   │   │   ├─→ Required: id, name, price, category
   │   │   ├─→ Optional: description, features, specs
   │   │   └─→ Images: pipe-separated URLs
   │   ├─→ Save CSV file locally
   │   └─→ [Continue to upload]
   │
   └─→ OPTION B: Use Existing CSV
       ├─→ Prepare CSV with correct format
       └─→ [Continue to upload]

[File Upload]
   │
   ├─→ Drag CSV file to upload area
   │   └─→ Or click "Browse Files"
   │
   ├─→ File selected notification appears
   │   ├─→ Filename displayed
   │   └─→ File size shown
   │
   └─→ Click "Upload & Validate"

[Validation Process]
   │
   ├─→ [System] Parse CSV with Papaparse
   │   ├─→ Convert to JSON array
   │   └─→ Extract rows
   │
   ├─→ [System] Validate each row with Zod
   │   ├─→ Check required fields
   │   ├─→ Validate data types
   │   ├─→ Check constraints (price > 0, etc.)
   │   └─→ Collect errors
   │
   └─→ Display validation results
       ├─→ Success count (green)
       ├─→ Error list (red with line numbers)
       └─→ Warning messages (yellow)

[Review Results]
   │
   ├─→ IF ERRORS EXIST:
   │   ├─→ Review error messages
   │   ├─→ Note problematic rows
   │   ├─→ Download error report
   │   ├─→ Fix CSV file
   │   └─→ [Return to file upload]
   │
   └─→ IF NO ERRORS:
       ├─→ Review success summary
       ├─→ Preview data table
       └─→ Click "Confirm Import"

[Import Confirmation]
   │
   ├─→ Confirmation dialog appears
   │   ├─→ "Import X products?"
   │   ├─→ "This will overwrite existing data"
   │   └─→ [Confirm] or [Cancel]
   │
   └─→ Click "Confirm"

[Data Import Process]
   │
   ├─→ [System] Transform data
   │   ├─→ Split pipe-separated values
   │   ├─→ Add timestamps
   │   ├─→ Generate unique IDs if needed
   │   └─→ Add metadata
   │
   ├─→ [System] Save to products.json
   │   ├─→ Backup existing file
   │   ├─→ Write new data
   │   └─→ Verify write success
   │
   └─→ Success notification appears
       └─→ "X products imported successfully"

[Regenerate Manifest]
   │
   ├─→ Click "Regenerate Manifest" button
   │
   ├─→ [System] Asset scanning process
   │   ├─→ Scan public/images/ folder
   │   │   ├─→ Match files by SKU/ID
   │   │   └─→ Catalog image paths
   │   │
   │   ├─→ Scan public/models/ folder
   │   │   ├─→ Find GLB/GLTF files
   │   │   └─→ Link to products
   │   │
   │   └─→ Generate data/manifest.json
   │       ├─→ Product → Assets mapping
   │       └─→ Save manifest file
   │
   └─→ Manifest regeneration success
       └─→ "Manifest updated: X assets linked"

[Cache Invalidation]
   │
   ├─→ [System] Invalidate React Query cache
   │   ├─→ Clear products cache
   │   ├─→ Clear categories cache
   │   └─→ Clear manifest cache
   │
   └─→ [System] Trigger refetch
       └─→ Frontend automatically updates

[Verify Import]
   │
   ├─→ Navigate to Inventory page
   │
   ├─→ Search for imported products
   │   ├─→ Use search bar
   │   ├─→ Filter by category
   │   └─→ Sort by date (newest first)
   │
   ├─→ Verify product details
   │   ├─→ Check images loaded
   │   ├─→ Verify 3D models linked
   │   ├─→ Review specifications
   │   └─→ Confirm pricing
   │
   └─→ Make adjustments if needed
       ├─→ Edit individual products
       └─→ Or re-import CSV with corrections

END: Products successfully imported and live

ERROR RECOVERY POINTS:
- Validation fails: Fix CSV and retry
- Import fails: Check file permissions, retry
- Manifest fails: Check asset file names
- Missing assets: Upload assets to correct folders
```

---

### Flow 3: Asset Management by SKU (Admin)

```
START: Admin needs to organize product assets
   │
   ├─→ Login to admin panel
   └─→ Navigate to "SKU Assets" page

[SKU Assets Overview]
   │
   ├─→ View stats dashboard
   │   ├─→ Total SKUs: 5
   │   ├─→ Total Assets: 17
   │   ├─→ Images: 12
   │   └─→ Storage: 15.2 MB
   │
   └─→ Select view mode

[Choose View Mode]
   │
   ├─→ OPTION A: By SKU Folder (Default)
   │   │
   │   ├─→ View grid of SKU folders
   │   │   ├─→ Each folder shows:
   │   │   │   ├─→ SKU number (e.g., SKU-001)
   │   │   │   ├─→ Product name
   │   │   │   ├─→ Asset count
   │   │   │   └─→ Folder icon
   │   │   │
   │   │   └─→ Folders arranged in 3-column grid
   │   │
   │   ├─→ Click on specific SKU folder
   │   │   │
   │   │   ├─→ Folder expands or navigates
   │   │   │
   │   │   └─→ View assets for that SKU
   │   │       ├─→ Assets table displays
   │   │       ├─→ Columns: File, Type, Size, Date
   │   │       └─→ Action buttons: View, Download, Delete
   │   │
   │   ├─→ Review assets in selected folder
   │   │   ├─→ Product images
   │   │   ├─→ 3D models
   │   │   ├─→ Documentation PDFs
   │   │   └─→ CAD files
   │   │
   │   └─→ Perform actions
   │       ├─→ View asset (preview)
   │       ├─→ Download asset
   │       ├─→ Delete asset (with confirmation)
   │       └─→ Upload new asset to folder
   │
   └─→ OPTION B: All Assets View
       │
       ├─→ Switch to "All Assets" tab
       │
       ├─→ View complete assets table
       │   ├─→ Shows all assets across all SKUs
       │   ├─→ Columns include SKU badge
       │   └─→ Paginated for performance
       │
       ├─→ Use search bar
       │   ├─→ Search by filename
       │   ├─→ Search by SKU
       │   └─→ Results filter in real-time
       │
       └─→ Sort and filter
           ├─→ Sort by date, size, type
           ├─→ Filter by file type
           └─→ Filter by SKU

[Upload New Asset]
   │
   ├─→ Click "Upload Assets" button
   │
   ├─→ Upload dialog opens
   │   ├─→ Select SKU from dropdown
   │   ├─→ Choose file type (Image/Document/Model)
   │   ├─→ Browse for file or drag & drop
   │   └─→ Add optional description
   │
   ├─→ Click "Upload" button
   │
   ├─→ [System] Processing
   │   ├─→ Validate file type and size
   │   ├─→ Generate unique filename
   │   ├─→ Copy to correct folder structure
   │   │   └─→ /public/assets/[SKU]/[type]/[filename]
   │   ├─→ Update manifest
   │   └─→ Link to product record
   │
   └─→ Upload success
       ├─→ Success notification appears
       ├─→ Asset appears in table
       └─→ Available in product pages

[Bulk Operations]
   │
   ├─→ Select multiple assets (checkboxes)
   │
   ├─→ Bulk action options appear
   │   ├─→ Download selected (creates ZIP)
   │   ├─→ Delete selected (with confirmation)
   │   └─→ Move to different SKU
   │
   └─→ Execute bulk action
       └─→ Progress indicator shows status

[Organization Best Practices]
   │
   ├─→ Naming conventions
   │   ├─→ Images: [SKU]-image-[number].jpg
   │   ├─→ Models: [SKU]-model-[version].glb
   │   └─→ Docs: [SKU]-[doc-type].pdf
   │
   ├─→ File structure
   │   └─→ /public/assets/
   │       ├─→ SKU-001/
   │       │   ├─→ images/
   │       │   ├─→ models/
   │       │   └─→ documents/
   │       └─→ SKU-002/
   │           └─→ [same structure]
   │
   └─→ Maintenance
       ├─→ Regular audit of unused assets
       ├─→ Archive old versions
       └─→ Backup critical assets

END: Assets organized and linked to products

INTEGRATION POINTS:
- Product pages automatically display linked assets
- 3D viewer loads models from SKU folder
- Download page shows available documents
- Manifest tracks all asset relationships
```

---

## Content Taxonomy

### Product Categorization Structure

```
Level 0: Root
│
├── Level 1: PRIMARY CATEGORIES
│   │
│   ├── Networking Equipment
│   │   ├── Level 2: SUBCATEGORIES
│   │   │   ├── Routers
│   │   │   │   └── Level 3: PRODUCT TYPES
│   │   │   │       ├── Wireless Routers
│   │   │   │       ├── Wired Routers
│   │   │   │       ├── Enterprise Routers
│   │   │   │       └── Travel Routers
│   │   │   │
│   │   │   ├── Switches
│   │   │   │   └── Types:
│   │   │   │       ├── Managed Switches
│   │   │   │       ├── Unmanaged Switches
│   │   │   │       ├── PoE Switches
│   │   │   │       └── Stackable Switches
│   │   │   │
│   │   │   ├── Access Points
│   │   │   │   └── Types:
│   │   │   │       ├── Indoor Access Points
│   │   │   │       ├── Outdoor Access Points
│   │   │   │       ├── Mesh Systems
│   │   │   │       └── Controller-based
│   │   │   │
│   │   │   └── Modems
│   │   │       └── Types:
│   │   │           ├── Cable Modems
│   │   │           ├── DSL Modems
│   │   │           ├── Fiber Modems
│   │   │           └── Hybrid Modems
│   │   │
│   │   └── Attributes:
│   │       ├── Speed (Mbps/Gbps)
│   │       ├── Port Count
│   │       ├── WiFi Standard (802.11ac, ax)
│   │       └── Power over Ethernet (Yes/No)
│   │
│   ├── Fiber Optics
│   │   ├── Cables
│   │   │   └── Types:
│   │   │       ├── Single-mode Fiber
│   │   │       ├── Multi-mode Fiber
│   │   │       ├── Armored Fiber
│   │   │       └── Patch Cables
│   │   │
│   │   ├── Connectors
│   │   │   └── Types:
│   │   │       ├── LC Connectors
│   │   │       ├── SC Connectors
│   │   │       ├── ST Connectors
│   │   │       └── MPO/MTP
│   │   │
│   │   └── Tools & Equipment
│   │       └── Types:
│   │           ├── Fusion Splicers
│   │           ├── OTDRs
│   │           ├── Cleavers
│   │           └── Power Meters
│   │
│   ├── Enterprise Solutions
│   │   ├── Cloud Services
│   │   │   └── Types:
│   │   │       ├── Cloud Storage
│   │   │       ├── Cloud Computing
│   │   │       └── Hybrid Cloud
│   │   │
│   │   ├── Security
│   │   │   └── Types:
│   │   │       ├── Firewalls
│   │   │       ├── VPN Solutions
│   │   │       ├── Intrusion Detection
│   │   │       └── Antivirus/Antimalware
│   │   │
│   │   └── Monitoring
│   │       └── Types:
│   │           ├── Network Monitoring
│   │           ├── Performance Management
│   │           └── Traffic Analysis
│   │
│   └── Accessories
│       ├── Cables
│       │   └── Types:
│       │       ├── Ethernet Cables (Cat5e, 6, 6a)
│       │       ├── Power Cables
│       │       └── Serial Cables
│       │
│       ├── Adapters
│       │   └── Types:
│       │       ├── Media Converters
│       │       ├── USB Adapters
│       │       └── Power Adapters
│       │
│       └── Mounting & Racks
│           └── Types:
│               ├── Wall Mounts
│               ├── Server Racks
│               ├── Cable Management
│               └── Patch Panels
```

---

### Metadata Structure per Product

```javascript
{
  // Identity
  id: "prod-12345",
  sku: "UBS-RTR-AC1200-001",
  name: "Wireless Router AC1200",
  slug: "wireless-router-ac1200",
  
  // Classification
  category: "Networking Equipment",
  subcategory: "Routers",
  productType: "Wireless Routers",
  
  // Content
  shortDescription: "High-performance dual-band router...",
  description: "Full detailed description...",
  features: [
    "Dual-band WiFi (2.4GHz + 5GHz)",
    "AC1200 speed (867 + 300 Mbps)",
    "4 Gigabit Ethernet ports",
    "USB 3.0 port for file sharing"
  ],
  
  // Specifications
  specifications: {
    "WiFi Standard": "802.11ac Wave 2",
    "WiFi Speed": "AC1200 (867 + 300 Mbps)",
    "Frequency": "2.4GHz and 5GHz",
    "Ethernet Ports": "4 x Gigabit LAN",
    "WAN Port": "1 x Gigabit",
    "USB Ports": "1 x USB 3.0",
    "Antennas": "4 External",
    "Processor": "Dual-core 880MHz",
    "Memory": "256MB RAM, 128MB Flash",
    "Dimensions": "10.2 x 6.3 x 1.4 inches",
    "Weight": "1.2 lbs"
  },
  
  // Pricing
  price: 89.99,
  compareAtPrice: 129.99, // Original price
  currency: "USD",
  taxable: true,
  bulkPricing: [
    { quantity: 10, price: 84.99 },
    { quantity: 50, price: 79.99 }
  ],
  
  // Inventory
  stock: 150,
  lowStockThreshold: 20,
  trackInventory: true,
  availableForSale: true,
  
  // Media
  images: [
    "/images/products/ubs-rtr-ac1200-001-front.jpg",
    "/images/products/ubs-rtr-ac1200-001-back.jpg",
    "/images/products/ubs-rtr-ac1200-001-ports.jpg"
  ],
  model3D: "/models/ubs-rtr-ac1200-001.glb",
  videos: [
    "https://youtube.com/watch?v=..."
  ],
  
  // Downloads
  downloads: [
    {
      name: "Product Datasheet",
      file: "/downloads/ubs-rtr-ac1200-datasheet.pdf",
      type: "PDF",
      size: "2.4 MB"
    },
    {
      name: "User Manual",
      file: "/downloads/ubs-rtr-ac1200-manual.pdf",
      type: "PDF",
      size: "5.8 MB"
    },
    {
      name: "Quick Start Guide",
      file: "/downloads/ubs-rtr-ac1200-quickstart.pdf",
      type: "PDF",
      size: "1.2 MB"
    }
  ],
  
  // SEO
  seo: {
    title: "AC1200 Wireless Router - Dual Band WiFi",
    description: "High-performance AC1200 dual-band...",
    keywords: ["wireless router", "ac1200", "dual band", "gigabit"]
  },
  
  // Tags & Labels
  tags: ["wireless", "dual-band", "gigabit", "home-office"],
  badges: ["New Arrival", "Best Seller", "3D Available"],
  
  // Relationships
  relatedProducts: ["prod-12346", "prod-12347"],
  bundledWith: [],
  compatibleWith: ["prod-accessories-001"],
  
  // Status & Dates
  status: "active", // active | draft | discontinued
  publishedAt: "2026-01-15T10:00:00Z",
  createdAt: "2026-01-10T14:30:00Z",
  updatedAt: "2026-01-26T09:15:00Z",
  
  // Admin
  vendor: "Unique Broadband Systems",
  manufacturer: "TechCorp Industries",
  warranty: "3 years manufacturer warranty",
  certifications: ["FCC", "CE", "RoHS"]
}
```

---

### Faceted Search Attributes

Products can be filtered by:

**Technical Specifications:**
- Speed range (0-100 Mbps, 100-1000 Mbps, 1+ Gbps)
- Port count (0-4, 5-8, 9-24, 25+)
- WiFi standard (802.11n, ac, ax/Wi-Fi 6)
- Power options (PoE, AC adapter, DC)

**Commercial Attributes:**
- Price range (sliders: $0-$50, $50-$200, $200+)
- Brand/Vendor
- Stock availability (In Stock, Low Stock, Pre-order)
- Condition (New, Refurbished, Open Box)

**Media Availability:**
- Has 3D model (Yes/No toggle)
- Has video (Yes/No)
- Has downloadable content

**Product Attributes:**
- New arrivals (Last 30 days)
- Best sellers (Top 20%)
- On sale (Has discount)
- Featured products

---

## Search & Filter Strategy

### Global Search Functionality

**Search Scope:**
- Product names
- SKU numbers
- Product descriptions
- Category names
- Tags and keywords
- Specifications (key features)

**Search Features:**

1. **Autocomplete/Type-ahead**
   ```
   User types: "router"
   
   Suggestions appear:
   ├── Products (5)
   │   ├── Wireless Router AC1200
   │   ├── Enterprise Router Pro
   │   └── Travel Router Mini
   │
   ├── Categories (2)
   │   └── Routers
   │
   └── Suggestions
       ├── "router with poe"
       └── "router gigabit"
   ```

2. **Search Results Page**
   - Relevance scoring (name > SKU > description)
   - Highlighting of matched terms
   - Did you mean? suggestions
   - Filters carried over from previous search

3. **Recent Searches**
   - Last 5 searches stored
   - Quick re-search capability
   - Clear history option

---

### Filter System

#### Desktop Filter Sidebar
```
┌─────────────────────────┐
│  FILTERS                │
│  ─────────────────────  │
│                         │
│  📂 Category            │
│  ✓ Networking Equipment │
│    ○ Routers            │
│    ○ Switches           │
│  ○ Fiber Optics         │
│                         │
│  💰 Price Range         │
│  [slider: $0 - $500]    │
│  $50 ─────●───────── $200│
│                         │
│  🏷️ Brand               │
│  ☐ Brand A              │
│  ☐ Brand B              │
│  ☐ Brand C              │
│                         │
│  📊 Stock Status        │
│  ☑ In Stock             │
│  ☐ Pre-order            │
│                         │
│  🎨 Has 3D Model        │
│  [Toggle: ON]           │
│                         │
│  ⚡ Speed               │
│  ☐ 0-100 Mbps          │
│  ☐ 100-1000 Mbps       │
│  ☑ 1+ Gbps             │
│                         │
│  [Clear All]            │
└─────────────────────────┘
```

**Features:**
- Sticky positioning (stays visible on scroll)
- Collapsible sections
- Count badges (e.g., "Routers (45)")
- Applied filters shown as chips at top
- One-click clear all

---

#### Mobile Filter Drawer
```
Trigger: [Filter] button in toolbar

Drawer slides up from bottom:
┌──────────────────────────────┐
│  ═══ Filters          [Done] │
├──────────────────────────────┤
│                              │
│  Category ▼                  │
│  Price Range ▼               │
│  Brand ▼                     │
│  Stock Status ▼              │
│  Features ▼                  │
│                              │
│  ─────────────────────────── │
│  [Clear All]  [Apply (25)]   │
└──────────────────────────────┘
```

**Behavior:**
- Full-screen overlay
- Accordion-style sections
- Apply button shows result count
- Changes applied on "Apply" click
- Can cancel/dismiss without applying

---

### Sort Options

**Available Sort Methods:**
```
Sort by: [Relevance ▼]

Dropdown options:
├── Relevance (default for search)
├── Featured (default for browsing)
├── Name: A to Z
├── Name: Z to A
├── Price: Low to High
├── Price: High to Low
├── Newest First
├── Most Popular
└── Best Rated
```

**Sort Behavior:**
- Persists across pagination
- Can combine with filters
- Visual indicator of active sort
- Quick toggle for price (up/down arrow)

---

### Advanced Search (Power Users)

**Access**: Products page > "Advanced Search" link

**Fields:**
- Product name (exact/contains)
- SKU (exact match)
- Category (multi-select)
- Price range (min/max inputs)
- Specifications:
  - Speed (dropdown)
  - Ports (number input)
  - WiFi standard (checkboxes)
- Date added (date range picker)
- Stock level (min quantity)

**Boolean Operators:**
- AND (all conditions must match)
- OR (any condition matches)
- NOT (exclude conditions)

**Save Searches:**
- Name saved search
- Quick access in user menu
- Email alerts for new matches

---

## Accessibility Features (WCAG 2.2 Level AA)

### Semantic HTML Structure

```html
<!-- Proper document outline -->
<header role="banner">
  <nav role="navigation" aria-label="Main navigation">
    <!-- Navigation items -->
  </nav>
</header>

<main role="main" id="main-content">
  <article>
    <h1>Product Name</h1>
    <!-- Product content -->
  </article>
</main>

<aside role="complementary" aria-label="Filters">
  <!-- Filter sidebar -->
</aside>

<footer role="contentinfo">
  <!-- Footer content -->
</footer>
```

---

### Keyboard Navigation

**Essential Shortcuts:**
- `Tab`: Move forward through interactive elements
- `Shift + Tab`: Move backward
- `Enter` or `Space`: Activate buttons/links
- `Esc`: Close modals/dialogs
- `Arrow keys`: Navigate within menus, carousels
- `/`: Focus search bar (like GitHub)

**Skip Links:**
```html
<a href="#main-content" class="skip-link">
  Skip to main content
</a>
<a href="#filters" class="skip-link">
  Skip to filters
</a>
```

**Focus Management:**
- Visible focus indicators (2px blue outline)
- Focus trap in modals
- Focus restoration after modal close
- Logical tab order (left-to-right, top-to-bottom)

---

### Screen Reader Support

**ARIA Labels:**
```html
<!-- Buttons with icon only -->
<button aria-label="Add to cart">
  <ShoppingCartIcon aria-hidden="true" />
</button>

<!-- Status messages -->
<div role="status" aria-live="polite">
  Product added to cart
</div>

<!-- Complex widgets -->
<div role="tablist" aria-label="Product information">
  <button role="tab" aria-selected="true" aria-controls="description-panel">
    Description
  </button>
  <div role="tabpanel" id="description-panel" aria-labelledby="description-tab">
    <!-- Content -->
  </div>
</div>

<!-- Form fields -->
<label for="email">
  Email address
  <span aria-required="true">(required)</span>
</label>
<input id="email" type="email" aria-describedby="email-hint" required>
<span id="email-hint">We'll never share your email</span>

<!-- Loading states -->
<div aria-busy="true" aria-live="polite">
  <span class="sr-only">Loading products...</span>
</div>
```

**Screen Reader Only Text:**
```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
```

---

### Color & Contrast

**Contrast Ratios (WCAG AA):**
- Normal text: 4.5:1 minimum
- Large text (18pt+): 3:1 minimum
- UI components: 3:1 minimum

**Color Examples:**
```
Main Website (Dark Theme):
- Text on background: #F9FAFB on #0A0B0D = 19.8:1 ✓
- Links: #60A5FA on #0A0B0D = 10.2:1 ✓
- Buttons: #3B82F6 on #F9FAFB = 4.7:1 ✓

Admin Panel (Light Theme):
- Text on background: #202124 on #F8F9FA = 16.1:1 ✓
- Primary: #1A73E8 on #FFFFFF = 4.6:1 ✓
- Error: #D93025 on #FFFFFF = 5.8:1 ✓
```

**Non-Color Indicators:**
- Error states: Red color + icon + text
- Success: Green color + icon + text
- Required fields: Asterisk + "required" text
- Links: Underline + color

---

### Form Accessibility

**Field Requirements:**
```html
<form novalidate>
  <!-- Label association -->
  <label for="name">
    Full Name
    <abbr title="required" aria-label="required">*</abbr>
  </label>
  <input 
    id="name"
    type="text"
    required
    aria-required="true"
    aria-invalid="false"
    aria-describedby="name-error"
  >
  <span id="name-error" role="alert"></span>

  <!-- Error message -->
  <input aria-invalid="true">
  <span role="alert" class="error">
    <Icon aria-hidden="true" />
    Please enter your full name
  </span>

  <!-- Help text -->
  <label for="password">Password</label>
  <input 
    id="password"
    type="password"
    aria-describedby="password-hint"
  >
  <span id="password-hint">
    Must be at least 8 characters
  </span>
</form>
```

**Form Validation:**
- Real-time validation (on blur)
- Clear error messages
- Error summary at top of form
- Focus first error on submit

---

### Alternative Text

**Images:**
```html
<!-- Decorative images -->
<img src="pattern.jpg" alt="" role="presentation">

<!-- Informative images -->
<img src="router.jpg" alt="Wireless Router AC1200 front view">

<!-- Functional images (links/buttons) -->
<a href="/cart">
  <img src="cart.svg" alt="View shopping cart">
</a>

<!-- Complex images -->
<img 
  src="network-diagram.jpg" 
  alt="Network topology diagram"
  aria-describedby="diagram-description"
>
<div id="diagram-description">
  Detailed description of network components and connections...
</div>
```

**3D Models:**
```html
<Canvas aria-label="3D product model. Use arrow keys to rotate.">
  <!-- 3D scene -->
</Canvas>
<p>
  Alternative: <a href="/images/product-front.jpg">View product images</a>
</p>
```

---

### Responsive Text Sizing

**Zoom Support:**
- Text readable at 200% zoom
- No horizontal scrolling at 200%
- Layout reflows appropriately
- No content loss or overlap

**Font Sizing:**
```css
/* Base size: 16px */
html {
  font-size: 100%; /* 16px */
}

body {
  font-size: 1rem; /* 16px */
  line-height: 1.5; /* 24px */
}

/* Responsive scaling */
@media (max-width: 640px) {
  html {
    font-size: 87.5%; /* 14px */
  }
}

/* User preference */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Responsive Design

### Breakpoint System

```css
/* Tailwind CSS Breakpoints */
/* Mobile-first approach */

/* Extra Small (default) */
/* 0px - 639px */
.container {
  width: 100%;
  padding: 1rem;
}

/* Small (sm) */
/* 640px - 767px */
@media (min-width: 640px) {
  .container {
    max-width: 640px;
  }
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Medium (md) */
/* 768px - 1023px */
@media (min-width: 768px) {
  .container {
    max-width: 768px;
  }
  .sidebar {
    display: block;
  }
}

/* Large (lg) */
/* 1024px - 1279px */
@media (min-width: 1024px) {
  .container {
    max-width: 1024px;
  }
  .grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

/* Extra Large (xl) */
/* 1280px - 1535px */
@media (min-width: 1280px) {
  .container {
    max-width: 1280px;
  }
}

/* 2XL */
/* 1536px+ */
@media (min-width: 1536px) {
  .container {
    max-width: 1536px;
  }
}
```

---

### Responsive Patterns

#### 1. Navigation
```
Mobile (<640px):
┌────────────────────────┐
│ [☰]  Logo  [🛒] [🔍]  │
└────────────────────────┘

Tablet (640px-1024px):
┌────────────────────────────────────┐
│ Logo  Home  Products  About  [🛒] │
└────────────────────────────────────┘

Desktop (>1024px):
┌─────────────────────────────────────────────────────┐
│ Logo    Products ▾  Services  About  Contact  [🛒] │
└─────────────────────────────────────────────────────┘
```

---

#### 2. Product Grid
```
Mobile: 1 column
┌─────────┐
│ Product │
├─────────┤
│ Product │
├─────────┤
│ Product │
└─────────┘

Tablet: 2 columns
┌─────────┬─────────┐
│ Product │ Product │
├─────────┼─────────┤
│ Product │ Product │
└─────────┴─────────┘

Desktop: 4 columns
┌────┬────┬────┬────┐
│ P  │ P  │ P  │ P  │
├────┼────┼────┼────┤
│ P  │ P  │ P  │ P  │
└────┴────┴────┴────┘
```

---

#### 3. Product Detail Page
```
Mobile (Stacked):
┌──────────────────┐
│  Image Gallery   │
├──────────────────┤
│  Product Info    │
│  - Name          │
│  - Price         │
│  - Description   │
│  - Add to Cart   │
└──────────────────┘

Desktop (Side-by-side):
┌────────────┬────────────┐
│            │  Product   │
│  Image     │  Info      │
│  Gallery   │  - Name    │
│            │  - Price   │
│            │  - Desc    │
│            │  - Cart    │
└────────────┴────────────┘
```

---

#### 4. Admin Data Table
```
Mobile (Card View):
┌─────────────────────┐
│ ┌─────────────────┐ │
│ │ Product Name    │ │
│ │ SKU: 12345      │ │
│ │ Price: $99      │ │
│ │ [Edit] [Delete] │ │
│ └─────────────────┘ │
│ ┌─────────────────┐ │
│ │ Product Name    │ │
│ │ ...             │ │
│ └─────────────────┘ │
└─────────────────────┘

Desktop (Table View):
┌─────────────────────────────────────┐
│ Name     │ SKU   │ Price │ Actions │
├──────────┼───────┼───────┼─────────┤
│ Product  │ 12345 │ $99   │ [E] [D] │
│ Product  │ 12346 │ $149  │ [E] [D] │
└─────────────────────────────────────┘
```

---

### Touch Target Sizes

**Minimum Sizes (WCAG 2.5.5):**
- Buttons: 44x44px minimum
- Links: 44x44px touch area (can use padding)
- Form inputs: 44px height minimum
- Icons: 24x24px visual, 44x44px touch area

**Implementation:**
```css
/* Button touch target */
.button {
  min-height: 44px;
  min-width: 44px;
  padding: 0.75rem 1.5rem;
}

/* Icon with larger touch area */
.icon-button {
  width: 24px;
  height: 24px;
  padding: 10px; /* Creates 44px touch area */
}

/* Link with expanded touch area */
.link {
  display: inline-block;
  padding: 0.5rem;
}
```

---

### Responsive Images

```html
<!-- Responsive with srcset -->
<img 
  src="product-800.jpg"
  srcset="
    product-400.jpg 400w,
    product-800.jpg 800w,
    product-1200.jpg 1200w
  "
  sizes="
    (max-width: 640px) 100vw,
    (max-width: 1024px) 50vw,
    33vw
  "
  alt="Product name"
  loading="lazy"
>

<!-- Next.js Image component -->
<Image
  src="/products/router.jpg"
  alt="Wireless Router"
  width={800}
  height={600}
  sizes="(max-width: 768px) 100vw, 50vw"
  priority={false}
/>

<!-- Picture element for art direction -->
<picture>
  <source media="(max-width: 640px)" srcset="mobile.jpg">
  <source media="(max-width: 1024px)" srcset="tablet.jpg">
  <img src="desktop.jpg" alt="Product">
</picture>
```

---

## Design Principles

### Main Website Design

#### 1. Modern & Professional
```
Visual Style:
├── Dark theme (#0A0B0D background)
├── High contrast text (#F9FAFB)
├── Accent color: Blue (#3B82F6)
├── Clean typography (Inter, system fonts)
└── Ample white space
```

**Implementation:**
- Dark backgrounds for hero sections
- Subtle gradients for depth
- Glass-morphism effects (sparingly)
- Smooth transitions (300ms ease-in-out)

---

#### 2. Visual Focus
```
Hierarchy:
1. Large hero images
2. Product images (hover zoom)
3. 3D models (interactive)
4. Supporting text
```

**Photography Guidelines:**
- High resolution (min 1920px wide)
- Consistent lighting and angles
- Clean backgrounds (white or gradient)
- Multiple angles per product
- Lifestyle shots where applicable

---

#### 3. Easy Discovery
```
Navigation Structure:
├── Clear category labels
├── Visual category icons
├── Persistent search bar
├── Breadcrumb trails
└── Related products
```

**User Assistance:**
- Tooltips on hover
- Empty state messages
- Loading skeletons
- Progress indicators
- Error messages with recovery actions

---

#### 4. Trust Building
```
Trust Signals:
├── Client logos (Fortune 500)
├── Certifications (ISO, FCC)
├── Security badges (SSL, PCI)
├── Customer reviews
├── Industry awards
└── Contact information
```

**Placement:**
- Footer: Certifications, payment methods
- Homepage: Client logos, testimonials
- Product pages: Warranty, return policy
- Checkout: Security badges, trust seals

---

### Admin Panel Design (Material Design 3)

#### 1. Efficiency First
```
Optimization Areas:
├── Quick actions dashboard
├── Keyboard shortcuts
├── Bulk operations
├── Inline editing
├── Auto-save drafts
└── Recently viewed
```

**Time-Saving Features:**
- CSV bulk import
- Duplicate product function
- Templates for common tasks
- Quick search (cmd/ctrl + K)
- Batch updates

---

#### 2. Clear Feedback
```
Notification Types:
├── Success (green, checkmark)
├── Error (red, X icon)
├── Warning (yellow, alert icon)
├── Info (blue, i icon)
└── Loading (spinner)
```

**Toast Notifications:**
```jsx
// Success
<Toast type="success">
  <CheckIcon />
  Product updated successfully
</Toast>

// Error with action
<Toast type="error">
  <XIcon />
  Upload failed
  <button>Retry</button>
</Toast>

// Loading
<Toast type="info">
  <Spinner />
  Importing products... (45/100)
</Toast>
```

---

#### 3. Data Visibility
```
Dashboard Widgets:
├── Stats cards (KPIs)
├── Charts (line, bar, pie)
├── Data tables (sortable)
├── Activity feed
└── Quick filters
```

**Table Features:**
- Column sorting (ascending/descending)
- Column filtering
- Column hiding/showing
- Export to CSV/Excel
- Pagination or infinite scroll
- Bulk selection
- Inline actions

---

#### 4. Google Material Design 3 Standards
```
Color System:
├── Primary: #1A73E8 (Google Blue)
├── Surface: #FFFFFF (White)
├── Background: #F8F9FA (Light Gray)
├── Error: #D93025 (Google Red)
├── Success: #1E8E3E (Google Green)
└── Text: #202124 (Near Black)
```

**Typography:**
```css
/* Google Material Design 3 */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

/* Headings */
h1 { font-size: 2rem; font-weight: 600; }
h2 { font-size: 1.5rem; font-weight: 600; }
h3 { font-size: 1.25rem; font-weight: 600; }

/* Body */
body { font-size: 0.875rem; line-height: 1.5; }
```

**Elevation System:**
```css
/* Surface levels */
--elevation-0: none; /* Base surface */
--elevation-1: 0 1px 2px rgba(0,0,0,0.05); /* Cards */
--elevation-2: 0 2px 4px rgba(0,0,0,0.08); /* Raised cards */
--elevation-3: 0 4px 8px rgba(0,0,0,0.12); /* Modals */
--elevation-4: 0 8px 16px rgba(0,0,0,0.16); /* Drawers */
```

**Components:**
- Filled buttons (primary actions)
- Outlined buttons (secondary)
- Text buttons (tertiary)
- Floating action button (FAB)
- Cards with subtle borders
- Chips for tags/filters
- Progress indicators
- Data tables

---

## Performance Considerations

### Main Website Optimizations

#### 1. 3D Model Preloading
```javascript
// Preload on hover
function ProductCard({ product }) {
  const handleMouseEnter = () => {
    if (product.model3D) {
      useGLTF.preload(product.model3D);
    }
  };
  
  return (
    <div onMouseEnter={handleMouseEnter}>
      {/* Card content */}
    </div>
  );
}
```

**Benefits:**
- Instant 3D model display on click
- Smooth user experience
- Reduced perceived loading time

---

#### 2. Image Optimization
```javascript
// Next.js Image component
<Image
  src="/products/router.jpg"
  alt="Router"
  width={800}
  height={600}
  quality={85} // Balance quality vs file size
  loading="lazy" // Below-fold images
  placeholder="blur" // Show blur while loading
  blurDataURL="data:image/jpeg;base64,..." // Blur placeholder
/>
```

**Strategies:**
- WebP format with JPEG fallback
- Responsive images (srcset)
- Lazy loading below the fold
- Image CDN (Cloudflare, Vercel)
- Blur-up loading effect

---

#### 3. React Query Caching
```javascript
// Query configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 60 seconds
      cacheTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  },
});

// Products query
function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
    staleTime: 60 * 1000,
  });
}
```

**Benefits:**
- Reduced API calls
- Instant data from cache
- Background refetching
- Optimistic updates

---

#### 4. Code Splitting
```javascript
// Dynamic imports
const AdminDashboard = dynamic(
  () => import('@/components/admin/dashboard'),
  { ssr: false, loading: () => <Skeleton /> }
);

// Route-based splitting (automatic in Next.js)
// Each page is its own chunk
app/
  page.tsx → chunk-home.js
  products/page.tsx → chunk-products.js
  admin/page.tsx → chunk-admin.js
```

**Results:**
- Smaller initial bundle
- Faster first paint
- Load code on demand

---

### Admin Panel Optimizations

#### 1. Virtual Scrolling
```javascript
// For large data tables
import { useVirtualizer } from '@tanstack/react-virtual';

function ProductTable({ products }) {
  const rowVirtualizer = useVirtualizer({
    count: products.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
  });
  
  return (
    <div ref={parentRef} style={{ height: '600px' }}>
      {rowVirtualizer.getVirtualItems().map((virtualRow) => (
        <div key={virtualRow.index}>
          {products[virtualRow.index].name}
        </div>
      ))}
    </div>
  );
}
```

**Benefits:**
- Render only visible rows
- Smooth scrolling with 1000s of items
- Reduced memory usage

---

#### 2. Debounced Search
```javascript
import { useDebouncedCallback } from 'use-debounce';

function SearchBar() {
  const [query, setQuery] = useState('');
  
  const debouncedSearch = useDebouncedCallback(
    (value) => {
      // Perform search API call
      fetchResults(value);
    },
    500 // Wait 500ms after user stops typing
  );
  
  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    debouncedSearch(value);
  };
  
  return <input value={query} onChange={handleChange} />;
}
```

**Benefits:**
- Reduced API calls
- Better UX (less flicker)
- Lower server load

---

#### 3. Optimistic Updates
```javascript
// Update UI immediately, rollback on error
function useUpdateProduct() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateProduct,
    onMutate: async (newProduct) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries(['products']);
      
      // Snapshot previous value
      const previous = queryClient.getQueryData(['products']);
      
      // Optimistically update
      queryClient.setQueryData(['products'], (old) =>
        old.map((p) => p.id === newProduct.id ? newProduct : p)
      );
      
      return { previous };
    },
    onError: (err, newProduct, context) => {
      // Rollback on error
      queryClient.setQueryData(['products'], context.previous);
    },
    onSettled: () => {
      // Refetch to ensure sync
      queryClient.invalidateQueries(['products']);
    },
  });
}
```

**Benefits:**
- Instant feedback
- Perceived performance
- Graceful error handling

---

#### 4. CSV Streaming
```javascript
// Process large CSV files in chunks
import Papa from 'papaparse';

function processLargeCSV(file) {
  return new Promise((resolve, reject) => {
    const results = [];
    
    Papa.parse(file, {
      worker: true, // Run in Web Worker
      step: (row) => {
        // Process each row as it's parsed
        results.push(validateRow(row.data));
      },
      complete: () => {
        resolve(results);
      },
      error: reject,
    });
  });
}
```

**Benefits:**
- Handle files > 10MB
- No browser freeze
- Progress updates

---

### Performance Metrics

**Target Metrics:**
```
Lighthouse Scores (Desktop):
├── Performance: 90+
├── Accessibility: 100
├── Best Practices: 90+
└── SEO: 100

Core Web Vitals:
├── LCP (Largest Contentful Paint): < 2.5s
├── FID (First Input Delay): < 100ms
└── CLS (Cumulative Layout Shift): < 0.1

Additional Metrics:
├── Time to First Byte: < 600ms
├── First Contentful Paint: < 1.8s
├── Time to Interactive: < 3.8s
└── Bundle Size: < 200KB (main chunk)
```

---

## Analytics & Metrics

### User Behavior Tracking

#### Customer Analytics
```javascript
// Event tracking structure
{
  event: "product_viewed",
  properties: {
    product_id: "prod-12345",
    product_name: "Wireless Router AC1200",
    category: "Networking Equipment",
    price: 89.99,
    has_3d_model: true,
    source: "search" | "category" | "featured"
  },
  user: {
    id: "user-67890",
    session_id: "sess-abc123"
  },
  timestamp: "2026-01-26T10:30:00Z"
}
```

**Key Events to Track:**

1. **Product Discovery**
   - `search_performed`: Query, results count
   - `filter_applied`: Filter type, values
   - `category_viewed`: Category name
   - `product_card_hovered`: Product ID

2. **Product Engagement**
   - `product_viewed`: Product details
   - `3d_model_interacted`: Rotation, zoom
   - `image_gallery_viewed`: Image index
   - `specification_tab_opened`: Tab name
   - `datasheet_downloaded`: File name

3. **Shopping Cart**
   - `product_added_to_cart`: Product, quantity
   - `cart_viewed`: Item count, total value
   - `quantity_updated`: Old vs new quantity
   - `product_removed_from_cart`: Product ID
   - `promo_code_applied`: Code, discount amount

4. **Checkout Process**
   - `checkout_started`: Cart value, item count
   - `checkout_step_completed`: Step number
   - `payment_method_selected`: Method type
   - `order_completed`: Order ID, total value
   - `checkout_abandoned`: Step abandoned at

5. **Navigation Patterns**
   - `page_viewed`: URL, referrer
   - `external_link_clicked`: Destination URL
   - `footer_link_clicked`: Link text
   - `breadcrumb_clicked`: Segment

---

#### Admin Analytics
```javascript
// Admin action tracking
{
  event: "product_imported",
  properties: {
    method: "csv",
    product_count: 150,
    success_count: 148,
    error_count: 2,
    duration_ms: 3200,
    file_size_mb: 2.4
  },
  user: {
    id: "admin-123",
    role: "admin",
    email: "admin@example.com"
  },
  timestamp: "2026-01-26T14:15:00Z"
}
```

**Admin Events:**

1. **Data Management**
   - `csv_imported`: Product/category count, errors
   - `product_created`: Manual creation
   - `product_updated`: Changed fields
   - `product_deleted`: Product ID
   - `bulk_action_performed`: Action type, item count
   - `manifest_regenerated`: Asset count

2. **Inventory Management**
   - `stock_updated`: Product, old/new stock
   - `low_stock_alert_triggered`: Product, threshold
   - `price_changed`: Product, old/new price

3. **System Usage**
   - `login_successful`: User, timestamp
   - `login_failed`: Email, reason
   - `settings_updated`: Section, changed fields
   - `search_performed`: Query, results
   - `filter_applied`: Filter type

4. **Performance**
   - `page_load_time`: Page, duration
   - `api_response_time`: Endpoint, duration
   - `error_occurred`: Error type, stack trace

---

### Conversion Funnel Analysis

```
CUSTOMER FUNNEL:

Homepage Visits (10,000)
    ↓ 65%
Product Page Views (6,500)
    ↓ 45%
Add to Cart (2,925)
    ↓ 60%
Checkout Started (1,755)
    ↓ 70%
Order Completed (1,229)
    
Overall Conversion Rate: 12.3%

KEY DROPOFF POINTS:
1. Homepage → Product Page (35%)
   - Improve featured products
   - Better category navigation
   - Add promotional banners

2. Product Page → Add to Cart (55%)
   - Missing product information
   - Unclear pricing
   - Out of stock items
   - Technical complexity

3. Add to Cart → Checkout (40%)
   - Unexpected shipping costs
   - Required account creation
   - Complex form
   - Limited payment options

4. Checkout → Order (30%)
   - Payment failures
   - Form validation errors
   - Shipping address issues
```

---

### Dashboard Metrics

#### Customer Metrics Dashboard
```
┌─────────────────────────────────────────────────────┐
│ TIME PERIOD: Last 30 Days                           │
├─────────────────────────────────────────────────────┤
│                                                     │
│ TRAFFIC                                             │
│ ├─ Total Visits: 45,320 (↑ 12%)                   │
│ ├─ Unique Visitors: 32,180 (↑ 15%)                │
│ ├─ Bounce Rate: 42% (↓ 3%)                        │
│ └─ Avg. Session Duration: 4m 32s (↑ 18s)          │
│                                                     │
│ ENGAGEMENT                                          │
│ ├─ Page Views: 182,560 (↑ 18%)                    │
│ ├─ Pages per Session: 4.03 (↑ 0.3)                │
│ ├─ 3D Model Views: 12,340 (↑ 25%)                 │
│ └─ Datasheet Downloads: 3,210 (↑ 8%)              │
│                                                     │
│ CONVERSION                                          │
│ ├─ Conversion Rate: 3.2% (↑ 0.4%)                 │
│ ├─ Add to Cart Rate: 8.5% (↑ 0.9%)                │
│ ├─ Checkout Completion: 68% (↑ 5%)                │
│ └─ Avg. Order Value: $487 (↑ $23)                 │
│                                                     │
│ TOP PRODUCTS                                        │
│ 1. Wireless Router AC1200 - 234 orders            │
│ 2. Network Switch 24-Port - 189 orders            │
│ 3. Fiber Cable 50m - 156 orders                   │
│                                                     │
│ TOP TRAFFIC SOURCES                                 │
│ 1. Organic Search: 45%                             │
│ 2. Direct: 28%                                     │
│ 3. Referral: 18%                                   │
│ 4. Social: 6%                                      │
│ 5. Email: 3%                                       │
│                                                     │
│ SEARCH QUERIES (Top 10)                             │
│ 1. "enterprise router" - 1,234 searches           │
│ 2. "wifi 6 access point" - 987 searches           │
│ 3. "fiber optic cable" - 856 searches             │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

#### Admin Metrics Dashboard
```
┌─────────────────────────────────────────────────────┐
│ ADMIN ACTIVITY - Last 30 Days                       │
├─────────────────────────────────────────────────────┤
│                                                     │
│ CONTENT UPDATES                                     │
│ ├─ Products Added: 47 (↑ 12)                      │
│ ├─ Products Updated: 234 (↑ 45)                   │
│ ├─ CSV Imports: 8 (↑ 3)                           │
│ └─ Bulk Updates: 12 (↑ 4)                         │
│                                                     │
│ DATA QUALITY                                        │
│ ├─ Complete Products: 487/500 (97.4%)             │
│ ├─ Missing Images: 13 (2.6%)                      │
│ ├─ Missing 3D Models: 425 (85%)                   │
│ └─ Incomplete Specs: 28 (5.6%)                    │
│                                                     │
│ SYSTEM USAGE                                        │
│ ├─ Active Admins: 5                               │
│ ├─ Login Sessions: 342                            │
│ ├─ Avg. Session: 28 minutes                       │
│ └─ Pages per Session: 18                          │
│                                                     │
│ PERFORMANCE                                         │
│ ├─ Avg. Page Load: 1.2s                           │
│ ├─ API Response: 180ms                            │
│ ├─ CSV Import Time: 3.5s (avg)                    │
│ └─ Manifest Regen: 2.1s                           │
│                                                     │
│ MOST ACTIVE ADMINS                                  │
│ 1. admin@example.com - 89 actions                 │
│ 2. manager@example.com - 67 actions               │
│ 3. editor@example.com - 45 actions                │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

### A/B Testing Strategy

**Elements to Test:**

1. **Homepage**
   - Hero headline variations
   - CTA button text/color
   - Featured products layout
   - Category display (grid vs list)

2. **Product Page**
   - Price display format
   - CTA button position
   - 3D model vs images default
   - Specification layout

3. **Checkout**
   - Single page vs multi-step
   - Guest checkout option
   - Progress indicator style
   - Form field order

4. **Admin**
   - Dashboard layout
   - Table vs card view default
   - Filter placement
   - Action button labels

**Testing Framework:**
```javascript
// Example: Test hero CTA
const HeroSection = () => {
  const variant = useABTest('hero-cta', {
    control: 'Browse Products',
    variant_a: 'Shop Now',
    variant_b: 'Explore Catalog'
  });
  
  return (
    <button onClick={trackConversion}>
      {variant}
    </button>
  );
};
```

---

## Conclusion

This Information Architecture document provides a comprehensive UX blueprint for the Unique Broadband Systems e-commerce platform. The structure balances:

✅ **User Needs** - Clear paths for discovery, research, and purchase  
✅ **Business Goals** - Efficient admin tools, data quality, conversions  
✅ **Accessibility** - WCAG 2.2 Level AA compliance throughout  
✅ **Performance** - Fast load times, smooth interactions  
✅ **Scalability** - Architecture supports growth and feature additions  
✅ **Maintainability** - Clear patterns, consistent design system  

### Next Steps

1. **User Testing** - Validate navigation and flows with real users
2. **Analytics Implementation** - Set up tracking for all key events
3. **A/B Testing** - Optimize conversion funnel elements
4. **Documentation Updates** - Keep this IA document current as features evolve
5. **Training** - Ensure admin users understand the system capabilities

---

**Document Control:**
- **Version**: 1.0
- **Last Updated**: January 26, 2026
- **Next Review**: February 26, 2026
- **Owner**: UX Architecture Team
- **Stakeholders**: Product, Engineering, Design, Marketing

---

*This document serves as the authoritative source for information architecture decisions and should be referenced for all UX design and development work.*
