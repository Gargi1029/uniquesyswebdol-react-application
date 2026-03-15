# UBS E-Commerce Information Architecture

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Site Configuration System](#site-configuration-system)
3. [Data Flow](#data-flow)
4. [Admin Panel Structure](#admin-panel-structure)
5. [API Endpoints](#api-endpoints)
6. [Database Schema](#database-schema)

---

## Architecture Overview

### Technology Stack
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Material Design 3
- **Data Storage**: JSON files (can be migrated to database)
- **State Management**: React Context + Hooks

### Design Principles
1. **Single Source of Truth**: All site content managed via `data/site-config.json`
2. **Reset to Defaults**: Every setting can be reset to factory defaults
3. **Real-time Updates**: Changes in admin immediately reflect on frontend
4. **Separation of Concerns**: Clear boundaries between admin, API, and frontend

---

## Site Configuration System

### Configuration Hierarchy
```
lib/site-config.ts          → TypeScript types + default values
data/site-config.json       → Persisted configuration (overrides defaults)
hooks/use-site-config.ts    → Client hook + server function
components/*                → Consume config via hook
```

### Configuration Sections

| Section | Purpose | Editable Fields |
|---------|---------|-----------------|
| `general` | Store identity | Name, tagline, logo, timezone, currency |
| `contact` | Contact information | Phone, email, address, business hours |
| `social` | Social media links | LinkedIn, Twitter, Facebook, YouTube |
| `seo` | Search optimization | Meta title, description, keywords, OG image |
| `homepage` | Home page content | Hero, about section, client logos, industries |
| `about` | About page content | Description, highlights, certifications |
| `footer` | Footer content | Links, copyright, certifications |
| `notifications` | Alert settings | Email, low stock, marketing preferences |
| `appearance` | Visual settings | Dark mode, colors, compact view |
| `ecommerce` | Store settings | Pricing, cart, checkout, tax, shipping |
| `security` | Security settings | 2FA, session timeout, password rules |
| `integrations` | Third-party services | Analytics, Stripe, Mailchimp, AWS |

### Reset to Defaults Flow
```
Admin clicks "Reset to Defaults"
         ↓
Confirmation dialog shown
         ↓
POST /api/admin/site-config/reset
         ↓
Server writes defaultSiteConfig to JSON
         ↓
Client refetches configuration
         ↓
All frontend components update
```

---

## Data Flow

### Read Flow (Frontend → Config)
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  Component      │ ←─ │ useSiteConfig()  │ ←─ │  API/File       │
│  (HeroSection)  │    │  hook            │    │  site-config    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

### Write Flow (Admin → Config)
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  Admin UI       │ ─→ │ PUT /api/admin/  │ ─→ │  JSON File      │
│  (Settings)     │    │ site-config      │    │  (data/)        │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

### Server-Side Rendering
```tsx
// In server components
import { getSiteConfig } from '@/hooks/use-site-config';

export async function MyComponent() {
  const config = await getSiteConfig();
  return <div>{config.general.storeName}</div>;
}
```

### Client-Side Rendering
```tsx
// In client components
'use client';
import { useSiteConfig } from '@/hooks/use-site-config';

export function MyClientComponent() {
  const { config, isLoading } = useSiteConfig();
  if (isLoading) return <Skeleton />;
  return <div>{config.general.storeName}</div>;
}
```

---

## Admin Panel Structure

### Navigation Hierarchy (M3 Design)
```
Admin Dashboard
├── Inventory (default)
│   ├── Products Overview Cards
│   └── Quick Actions
├── Products
│   ├── Data Table (sortable, filterable)
│   ├── Add/Edit Product Dialog
│   └── Bulk Actions
├── Categories
│   ├── Category Tree
│   ├── Add/Edit Category
│   └── Assign Products
├── Orders
│   ├── Order List
│   ├── Order Details
│   └── Status Updates
├── Customers
│   ├── Customer List
│   └── Customer Details
├── Analytics
│   ├── Sales Charts
│   ├── Traffic Stats
│   └── Product Performance
└── Settings (Site Config Manager)
    ├── General Settings
    ├── Contact Information
    ├── Homepage Content
    ├── About Page
    ├── Footer Configuration
    ├── SEO Settings
    ├── E-Commerce Settings
    ├── Notifications
    ├── Appearance
    ├── Security
    └── Integrations
```

### Admin Components Map
| Component | File | Purpose |
|-----------|------|---------|
| Dashboard Shell | `m3-admin-dashboard.tsx` | Main layout orchestrator |
| Navigation Rail | `m3-navigation-rail.tsx` | Desktop sidebar |
| Mobile Drawer | `m3-mobile-drawer.tsx` | Mobile navigation |
| Top App Bar | `m3-top-app-bar.tsx` | Header with search |
| Products Table | `m3-products-data-table.tsx` | Product management |
| Product Dialog | `m3-product-dialog.tsx` | Add/Edit product modal |
| Analytics | `m3-analytics.tsx` | Charts and stats |
| Site Config | `m3-site-config-manager.tsx` | Settings management |

---

## API Endpoints

### Site Configuration
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/admin/site-config` | GET | Fetch current config |
| `/api/admin/site-config` | PUT | Update config |
| `/api/admin/site-config/reset` | POST | Reset to defaults |

### Products
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/products` | GET | List products |
| `/api/products` | POST | Create product |
| `/api/products/[id]` | GET | Get product |
| `/api/products/[id]` | PUT | Update product |
| `/api/products/[id]` | DELETE | Delete product |

### Categories
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/categories` | GET | List categories |
| `/api/categories` | POST | Create category |
| `/api/categories/[id]` | PUT | Update category |
| `/api/categories/[id]` | DELETE | Delete category |

### Orders
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/orders` | GET | List orders |
| `/api/orders/[id]` | GET | Get order details |
| `/api/orders/[id]` | PUT | Update order status |

---

## Database Schema

### Products (`data/products.json`)
```typescript
interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  category: string;
  subcategory?: string;
  price: number;
  stock: number;
  images: string[];
  specifications: Record<string, string>;
  features: string[];
  status: 'active' | 'draft' | 'discontinued';
  createdAt: string;
  updatedAt: string;
}
```

### Categories (`data/categories.json`)
```typescript
interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  parentId?: string;
  order: number;
  isActive: boolean;
}
```

### Orders (`data/orders.json`)
```typescript
interface Order {
  id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    company?: string;
  };
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
```

### Site Configuration (`data/site-config.json`)
See `lib/site-config.ts` for complete TypeScript interface.

---

## Frontend-Admin Integration

### How Components Consume Config

1. **Server Components** (Recommended for SEO)
```tsx
// components/home/hero-section.tsx
import { getSiteConfig } from '@/hooks/use-site-config';

export async function HeroSection() {
  const config = await getSiteConfig();
  const hero = config.homepage.hero;
  
  return (
    <section>
      <h1>{hero.title} <span>{hero.highlightedText}</span></h1>
      <p>{hero.description}</p>
    </section>
  );
}
```

2. **Client Components** (For interactive elements)
```tsx
'use client';
import { useSiteConfig } from '@/hooks/use-site-config';

export function ContactInfo() {
  const { config, isLoading } = useSiteConfig();
  
  if (isLoading) return <Skeleton />;
  
  return (
    <address>
      <p>{config.contact.phone}</p>
      <p>{config.contact.email}</p>
    </address>
  );
}
```

### Cache Invalidation
When admin updates settings, call `invalidateSiteConfigCache()` to force refetch:

```tsx
import { invalidateSiteConfigCache } from '@/hooks/use-site-config';

async function handleSave(newConfig) {
  await fetch('/api/admin/site-config', {
    method: 'PUT',
    body: JSON.stringify(newConfig)
  });
  invalidateSiteConfigCache();
}
```

---

## Security Considerations

1. **Authentication**: Admin routes protected via session/JWT
2. **Authorization**: Role-based access (admin, editor, viewer)
3. **Input Validation**: All API inputs sanitized
4. **CSRF Protection**: Next.js built-in protection
5. **Rate Limiting**: Recommended for production

---

## Migration Path

### To PostgreSQL/MySQL
1. Create database tables matching JSON schemas
2. Update `lib/db.ts` with database connection
3. Create migration scripts
4. Update API routes to use database queries

### To Headless CMS (Strapi, Sanity)
1. Define content types in CMS
2. Create API adapters
3. Update hooks to fetch from CMS
4. Maintain backward compatibility with JSON fallback

---

## Quick Reference

### Adding New Configurable Content

1. **Add to TypeScript interface** (`lib/site-config.ts`)
```typescript
interface SiteConfig {
  // ... existing
  newSection: {
    field1: string;
    field2: boolean;
  };
}
```

2. **Add defaults** (`lib/site-config.ts`)
```typescript
export const defaultSiteConfig: SiteConfig = {
  // ... existing
  newSection: {
    field1: 'Default value',
    field2: true,
  },
};
```

3. **Add UI in admin** (`m3-site-config-manager.tsx`)
```tsx
{activeSection === 'newSection' && (
  <SettingsCard title="New Section" icon="icon_name">
    {renderTextField('newSection.field1', 'Field 1', 'Enter value')}
    {renderToggle('newSection.field2', 'Field 2', 'Description')}
  </SettingsCard>
)}
```

4. **Consume in frontend**
```tsx
const config = await getSiteConfig();
const value = config.newSection.field1;
```
