# RBAC Visual Implementation Guide

## Table Actions - Before & After

### BEFORE: All Users Same Access
```
Product Name | Series/SKU | Category | Status | Images | Actions
─────────────────────────────────────────────────────────────────
Widget A     | WR90-001   | Widgets  | Active | 3      | ⋯ Edit, Delete
Widget B     | WR62-002   | Widgets  | Active | 2      | ⋯ Edit, Delete
Widget C     | WR42-001   | Parts    | Disabled| 1      | ⋯ Edit, Delete

All users see Edit + Delete regardless of role
```

### AFTER: Role-Based Actions

#### Viewer Role
```
Product Name | Series/SKU | Category | Status | Images | Actions
─────────────────────────────────────────────────────────────────
Widget A     | WR90-001   | Widgets  | Active | 3      | 🔒
Widget B     | WR62-002   | Widgets  | Active | 2      | 🔒
Widget C     | WR42-001   | Parts    | Disabled| 1      | 🔒

Action: Lock icon (no dropdown menu)
Tooltip: "You don't have permission to edit or delete products"
```

#### Editor Role
```
Product Name | Series/SKU | Category | Status | Images | Actions
─────────────────────────────────────────────────────────────────
Widget A     | WR90-001   | Widgets  | Active | 3      | ⋯ 
Widget B     | WR62-002   | Widgets  | Active | 2      | ⋯
Widget C     | WR42-001   | Parts    | Disabled| 1      | ⋯

Dropdown menu (⋯):
  ✓ Edit
  🔒 Delete (admin only)
```

#### Manager/Admin Role
```
Product Name | Series/SKU | Category | Status | Images | Actions
─────────────────────────────────────────────────────────────────
Widget A     | WR90-001   | Widgets  | Active | 3      | ⋯
Widget B     | WR62-002   | Widgets  | Active | 2      | ⋯
Widget C     | WR42-001   | Parts    | Disabled| 1      | ⋯

Dropdown menu (⋯):
  ✓ Edit
  ─────────────
  ✓ Delete
```

---

## Form Access - Before & After

### BEFORE: Form Always Enabled
```
┌─────────────────────────────┐
│  Edit Product               │
│                             │
│ [Basic Info] [SEO] [Config] │
│                             │
│ Category: _________ ▼       │
│ Product Name: ____________  │
│ Series: ___________________│
│ SKU: ______________________│
│                             │
│ [Cancel] [Update Product]   │
└─────────────────────────────┘

All users can edit all fields regardless of role
```

### AFTER: Permission-Based Form Access

#### Viewer Role (Read-Only Alert)
```
┌─────────────────────────────┐
│  Edit Product               │
│  Read product details       │
│                             │
│ ⚠️ READ-ONLY MODE           │
│ You don't have permission   │
│ to edit products            │
│                             │
│ [Basic Info][SEO][Config]   │
│ (all tabs disabled)         │
│ Category: _________ ▼       │
│ Product Name: ____________  │
│ (all fields disabled)       │
│                             │
│ [Close] [🔒 No Permission]  │
└─────────────────────────────┘

State:
- Titles show "Read product details"
- Yellow "Read-Only Mode" alert
- All tabs disabled (grayed out)
- All form fields disabled
- Save button shows "No Permission"
```

#### Editor Role (Full Access)
```
┌─────────────────────────────┐
│  Edit Product               │
│  Update product details     │
│                             │
│ [Basic Info] [SEO] [Config] │
│                             │
│ Category: _________ ▼       │
│ Product Name: ____________  │
│ Series: ___________________│
│ SKU: ______________________│
│ (all enabled)              │
│                             │
│ [Cancel] [✓ Update Product] │
└─────────────────────────────┘

State:
- All tabs enabled and clickable
- All form fields enabled
- Save button active (black, clickable)
```

#### Manager/Admin (Same as Editor)
```
Same as Editor (all access)
```

---

## Add Product Button - Before & After

### BEFORE: Always Enabled
```
┌─────────────────────┬────────────────────────────┐
│ Products            │+ Add Product               │
│ (tab label)         │(black button, always active)│
└─────────────────────┴────────────────────────────┘

All users can add products
```

### AFTER: Permission-Based

#### Viewer Role
```
┌─────────────────────┬────────────────────────────┐
│ Products            │ 🔒 No Permission           │
│ (tab label)         │(gray button, disabled)     │
└─────────────────────┴────────────────────────────┘

Tooltip: "You don't have permission to create products"
```

#### Editor/Manager/Admin
```
┌─────────────────────┬────────────────────────────┐
│ Products            │ + Add Product              │
│ (tab label)         │(black button, active)      │
└─────────────────────┴────────────────────────────┘

Button is clickable, opens form
```

---

## Header with Role Badge - Before & After

### BEFORE: No Role Display
```
┌────────────────────────────────────────────────┐
│ Products & Categories                          │
│ Manage your complete product catalog            │
└────────────────────────────────────────────────┘
```

### AFTER: Role Badge in Header
```
┌────────────────────────────────────────────────┐
│ Products & Categories         Role: 🔷 Editor  │
│ Manage your complete product catalog            │
└────────────────────────────────────────────────┘
```

Color coding by role:
- Viewer: Gray badge
- Editor: Blue badge
- Manager: Purple badge
- Admin: Black badge

---

## Component State Matrix

### ProductTableEnhanced

| Element | Viewer | Editor | Manager | Admin |
|---------|--------|--------|---------|-------|
| View Table | ✓ | ✓ | ✓ | ✓ |
| Edit Button | 🔒 | ✓ | ✓ | ✓ |
| Delete Button | Hidden | 🔒 | 🔒 | ✓ |
| Action Menu | 🔒 | ✓ | ✓ | ✓ |

Legend: ✓ = Enabled, 🔒 = Disabled/Locked, Hidden = Not shown

### ProductFormDrawer

| Element | Viewer | Editor | Manager | Admin |
|---------|--------|--------|---------|-------|
| Form Title | (Read-Only) | (Update) | (Update) | (Update) |
| Read-Only Alert | ✓ Shows | (Hidden) | (Hidden) | (Hidden) |
| Basic Tab | 🔒 | ✓ | ✓ | ✓ |
| SEO Tab | 🔒 | ✓ | ✓ | ✓ |
| Config Tab | 🔒 | ✓ | ✓ | ✓ |
| Save Button | 🔒 | ✓ | ✓ | ✓ |
| Form Fields | 🔒 | ✓ | ✓ | ✓ |

### ProductsAdminPageOptimized

| Element | Viewer | Editor | Manager | Admin |
|---------|--------|--------|---------|-------|
| Products Table | ✓ | ✓ | ✓ | ✓ |
| Search Bar | ✓ | ✓ | ✓ | ✓ |
| Category Filter | ✓ | ✓ | ✓ | ✓ |
| Add Product Button | 🔒 | ✓ | ✓ | ✓ |
| Role Badge | ✓ | ✓ | ✓ | ✓ |

---

## User Journey by Role

### Viewer Journey
```
Login as Viewer
    ↓
See Product Table (read-only)
    ↓
Try to Click Edit → Lock icon shown
    ↓
Try to Click Delete → Action menu locked
    ↓
Try to Click Add Product → Button disabled
    ↓
See: "You don't have permission..."
    ↓
Can only view products
```

### Editor Journey
```
Login as Editor
    ↓
See Product Table (with Edit enabled)
    ↓
Click Edit Product → Form opens
    ↓
Fill in product details → All fields available
    ↓
See Delete hidden (marked "admin only")
    ↓
Click Save → Product updated
```

### Manager Journey
```
Login as Manager
    ↓
See Product Table (same as Editor)
    ↓
Create/Edit products (same as Editor)
    ↓
Access Analytics (if feature exists)
    ↓
Export Data (if feature exists)
    ↓
Cannot delete products
```

### Admin Journey
```
Login as Admin
    ↓
See Product Table (full access)
    ↓
Can Click Edit → Opens form
    ↓
Can Click Delete → With confirmation
    ↓
Can Click Add Product → Opens form
    ↓
All features available, no restrictions
```

---

## Dropdown Menu States

### Viewer
```
Table Row
  More Menu (⋯) → 🔒 Locked Icon
              (No dropdown opens)
```

### Editor
```
Table Row
  More Menu (⋯) ↓
  ┌─────────────┐
  │ Edit        │
  ├─────────────┤
  │ 🔒 Delete   │ (disabled, shows "admin only")
  │ (admin only)│
  └─────────────┘
```

### Manager/Admin
```
Table Row
  More Menu (⋯) ↓
  ┌─────────────┐
  │ Edit        │
  ├─────────────┤
  │ Delete      │
  └─────────────┘
```

---

## Button States

### Add Product Button

#### Allowed (Editor+)
```
┌──────────────────┐
│ + Add Product    │
│ (bg: black)      │
│ (text: white)    │
│ (cursor: pointer)│
│ (clickable)      │
└──────────────────┘
```

#### Not Allowed (Viewer)
```
┌──────────────────┐
│ 🔒 No Permission │
│ (bg: gray)       │
│ (text: gray)     │
│ (cursor: not)    │
│ (disabled)       │
└──────────────────┘
```

### Save Button in Form

#### Allowed (Editor+)
```
┌──────────────────────┐
│ ✓ Update Product     │
│ (bg: black)          │
│ (text: white)        │
│ (cursor: pointer)    │
└──────────────────────┘
```

#### Not Allowed (Viewer)
```
┌──────────────────────┐
│ 🔒 No Permission     │
│ (bg: gray)           │
│ (text: gray)         │
│ (cursor: not)        │
│ (disabled)           │
└──────────────────────┘
```

---

## Hover Tooltips

| Element | Viewer Tooltip | Editor+ Tooltip |
|---------|---|---|
| Lock Icon (table) | "You don't have permission to edit or delete products" | N/A |
| Lock Icon (form) | "You don't have permission to create products" | N/A |
| Delete Option | "Delete (admin only)" | N/A |
| Add Product Button | "You don't have permission to create products" | N/A |
| SEO Tab | "Editor or higher role required" | N/A |

---

## Loading States

### While Fetching Session
```
Spinner animation (rotating circle)
Text: "Loading user role..."
All permission-dependent elements disabled
```

### Session Loaded
```
Role Badge displays actual role
Permission-dependent elements enable/disable based on role
```

### Session Load Error
```
Error Alert: "Failed to load user role"
All elements default to most restrictive (Viewer) permissions
```

---

## Color Coding

### Role Badges
```
Viewer  → Gray (#6B7280)
Editor  → Blue (#3B82F6)
Manager → Purple (#A855F7)
Admin   → Black (#1F2937)
```

### Permission States
```
✓ Allowed  → Black background, white text
🔒 Locked  → Gray background, gray text
⚠️ Alert   → Yellow background, yellow text
```

---

## Responsive Behavior

### Desktop (>= 1024px)
```
[Header with Role Badge] [+ Add Product Button]
[Search Bar] [Category Filter]
[Full Product Table with all columns]
[Dropdown menus appear to the right]
```

### Tablet (768px - 1023px)
```
[Header]
[Role Badge]
[+ Add Button] (full width)
[Search and Filter stacked]
[Table columns may stack or scroll]
```

### Mobile (< 768px)
```
[Header]
[Role Badge]
[+ Add Button] (full width)
[Search and Filter stacked]
[Table scrollable horizontally]
[Dropdown menus full viewport width]
```

---

## Summary of Changes

### For Users
1. **Visual feedback** when features are restricted
2. **Clear lock icons** showing what they can't access
3. **Role badge** reminding them of their current role
4. **Helpful tooltips** explaining why features are unavailable

### For Admins
1. **Easy role assignment** in user management
2. **Clear permission matrix** for understanding access levels
3. **Extensible system** for adding new roles
4. **Audit trail** of who has which role (if logged)

### For Developers
1. **Centralized hook** (`useAdminSession`, `useCan`) for permission checks
2. **Reusable components** (`PermissionGate`, `RoleGuard`)
3. **Type-safe** roles and permissions
4. **Well-documented** with examples and patterns

---

## Before/After Summary

| Aspect | Before | After |
|--------|--------|-------|
| **Permissions** | All admins = full access | 4-tier role hierarchy |
| **Visibility** | No role indication | Role badge in header |
| **Feedback** | No restriction feedback | Lock icons + tooltips |
| **Add Product** | Always enabled | Restricted to Editor+ |
| **Edit/Delete** | Always available | Role-based visibility |
| **Forms** | Always editable | Disable based on role |
| **Documentation** | None | Complete guides |

This delivers a professional, self-explanatory interface where users immediately understand what they can and cannot do based on their role. 🎯
