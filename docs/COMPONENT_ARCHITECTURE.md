# Product Admin Architecture & Component Flow Diagram

## 1. Page Structure Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                   ProductsAdminPageOptimized                        │
│                                                                     │
│ ┌────────────────────────────────────────────────────────────────┐ │
│ │ Header                                                          │ │
│ │ ├─ Breadcrumb: Admin > Products                              │ │
│ │ └─ Title: "Products & Categories"                            │ │
│ └────────────────────────────────────────────────────────────────┘ │
│                                                                     │
│ ┌────────────────────────────────────────────────────────────────┐ │
│ │ Tabs (Products / Categories)                                  │ │
│ └────────────────────────────────────────────────────────────────┘ │
│                                                                     │
│ ┌────────────── PRODUCTS TAB ─────────────────────────────────┐    │
│ │ ┌──────────────────────────────────────────────────────────┐ │   │
│ │ │ Toolbar Section                                          │ │   │
│ │ │ ├─ Search Input (by name/SKU/series)                   │ │   │
│ │ │ ├─ Category Filter Dropdown                            │ │   │
│ │ │ └─ CTA Button: "+ Add Product"                         │ │   │
│ │ └──────────────────────────────────────────────────────────┘ │   │
│ │                                                              │   │
│ │ ┌──────────────────────────────────────────────────────────┐ │   │
│ │ │ Results Stats                                            │ │   │
│ │ │ "Showing 25 of 100 products | All categories"    [Badge]│ │   │
│ │ └──────────────────────────────────────────────────────────┘ │   │
│ │                                                              │   │
│ │ ┌──────────────────── ProductTableEnhanced ──────────────┐ │   │
│ │ │                                                        │ │   │
│ │ │  Header Row (sticky gray background)               │ │   │
│ │ │  ┌────────────────────────────────────────────────┐│ │   │
│ │ │  │ Product │Series/SKU │Category│Status│Images│Act│ │   │
│ │ │  └────────────────────────────────────────────────┘│ │   │
│ │ │                                                    │ │   │
│ │ │  Data Rows (py-2.5 for density - 15+ rows visible)│ │   │
│ │ │  ┌────────────────────────────────────────────────┐│ │   │
│ │ │  │ Product A │WR90/SKU-001│Waveguides│ ●Active│1 │⋮│ │   │
│ │ │  ├────────────────────────────────────────────────┤│ │   │
│ │ │  │ Product B │WR62/SKU-002│Couplers  │●Disabled│0 │⋮│ │   │
│ │ │  ├────────────────────────────────────────────────┤│ │   │
│ │ │  │ Product C │WR42/SKU-003│Splitters │●Active │2 │⋮│ │   │
│ │ │  └────────────────────────────────────────────────┘│ │   │
│ │ │  ... more rows ...                                 │ │   │
│ │ │                                                    │ │   │
│ │ │  Action Menu (hover-reveal):                      │ │   │
│ │ │  ⋮ → [Edit | Delete]                             │ │   │
│ │ │                                                    │ │   │
│ │ └────────────────────────────────────────────────────┘ │   │
│ │                                                         │   │
│ └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│ ┌─── CATEGORIES TAB (Hidden by default) ──────────────────┐    │
│ │ Grid of category cards with images                     │    │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

    ↓ User clicks "Add Product" OR table "Edit" button
    
┌─────────────────────────────────────────────────────────────────────┐
│                     ProductFormDrawer                               │
│                  (Slides in from right)                            │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────────┐│
│ │ Sticky Header (stays at top while scrolling)                  ││
│ │ ┌─────────────────────────────────────────────────────────┐  ││
│ │ │ "Add New Product"                                   [×] │  ││
│ │ │ "Create a new product in 3 steps"                      │  ││
│ │ └─────────────────────────────────────────────────────────┘  ││
│ └─────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────────┐│
│ │ Scrollable Content Area                                        ││
│ │                                                                 ││
│ │ Step Indicator: ━━━ ━ ━   1 of 3                             ││
│ │                                                                 ││
│ │ [Basic Info] [SEO] [Config] (Tabs)                           ││
│ │                                                                 ││
│ │ ┌───────────────────────────────────────────────────────┐   ││
│ │ │ BASIC INFO TAB (onload)                              │   ││
│ │ │                                                        │   ││
│ │ │ Category *              [Dropdown ▼]                  │   ││
│ │ │ Product Name *          [____________]                │   ││
│ │ │ Series Number           [____________]                │   ││
│ │ │ SKU *                   [___________]                 │   ││
│ │ │                         ✓ SKU available (green)       │   ││
│ │ │ Part Number Prefix      [____________]                │   ││
│ │ │ Description             [__________________________________________]
│ │ │                         [__________________________________________]
│ │ │ Pricing Enabled         [Toggle ON/OFF]               │   ││
│ │ └───────────────────────────────────────────────────────┘   ││
│ │                                                                 ││
│ │ ┌───────────────────────────────────────────────────────┐   ││
│ │ │ SEO TAB (hidden, accessible via tab)                │   ││
│ │ │                                                        │   ││
│ │ │ Meta Title              [_____] 45/60 chars          │   ││
│ │ │ Meta Description        [_________________] 120/160   │   ││
│ │ │ Keywords                [Add keyword + Enter]        │   ││
│ │ │                         [keyword1] [keyword2] [x]     │   ││
│ │ └───────────────────────────────────────────────────────┘   ││
│ │                                                                 ││
│ │ ┌───────────────────────────────────────────────────────┐   ││
│ │ │ CONFIGURATION TAB (hidden, accessible via tab)      │   ││
│ │ │                                                        │   ││
│ │ │ Waveguide Sizes:  ☐ WR90  ☐ WR62  ☐ WR42  ☐ WR28   │   ││
│ │ │ Materials:        ☐ ALU   ☐ CU    ☐ BRASS ☐ SS     │   ││
│ │ │ Geometries:       ☐ COVER ☐ FLANGE ☐ WAVEGUIDE      │   ││
│ │ │ Finishes:         ☐ NICK  ☐ GOLD  ☐ SILVER ☐ BARE  │   ││
│ │ │ Paint Options:    ☐ NONE  ☐ BLK   ☐ CUSTOM          │   ││
│ │ └───────────────────────────────────────────────────────┘   ││
│ │                                                                 ││
│ └─────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────────┐│
│ │ Sticky Footer (always visible at bottom)                      ││
│ │ ┌─────────────────────────────────────────────────────────┐  ││
│ │ │ [Cancel]  [Create Product]                             │  ││
│ │ └─────────────────────────────────────────────────────────┘  ││
│ └─────────────────────────────────────────────────────────────────┘│
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 2. Component Hierarchy

```
ProductsAdminPageOptimized (Main Page)
│
├─── State Management
│    ├─ products: Product[]
│    ├─ categories: Category[]
│    ├─ loading: boolean
│    ├─ editingProduct: Product | null
│    ├─ showDrawer: boolean
│    ├─ searchTerm: string
│    └─ selectedCategory: string
│
├─── Data Loading
│    └─ loadData()
│        ├─ fetch('/api/admin/products')
│        └─ fetch('/api/admin/categories')
│
├─── Event Handlers
│    ├─ saveProduct(formData)
│    │  └─ fetch('/api/admin/products', POST)
│    ├─ deleteProduct(id)
│    │  └─ fetch('/api/admin/products', POST with delete action)
│    ├─ handleEditProduct(product)
│    ├─ handleAddProduct()
│    └─ resetForm()
│
└─── Rendering
     │
     ├─ Header
     │  ├─ Breadcrumb
     │  └─ Title & Description
     │
     ├─ Tabs Container
     │  │
     │  ├─ TabsList (Products | Categories)
     │  │
     │  ├─ PRODUCTS TAB
     │  │  ├─ Toolbar
     │  │  │  ├─ Search Input
     │  │  │  ├─ Category Select
     │  │  │  └─ "+ Add Product" Button
     │  │  │
     │  │  ├─ Results Stats Card
     │  │  │
     │  │  └─ Card Container
     │  │     └─ ProductTableEnhanced ◄──── SubComponent
     │  │         ├─ TableHeader
     │  │         │  └─ Header Columns
     │  │         │
     │  │         └─ TableBody
     │  │            └─ Data Rows (mapped)
     │  │               ├─ Product Info (name + partNumber)
     │  │               ├─ Series/SKU (monospace)
     │  │               ├─ Category Badge
     │  │               ├─ StatusBadge SubComponent
     │  │               ├─ ImageIndicator SubComponent
     │  │               └─ ActionMenu SubComponent
     │  │                  └─ DropdownMenu (Edit/Delete)
     │  │
     │  └─ CATEGORIES TAB
     │     └─ Category Cards Grid
     │
     └─ ProductFormDrawer ◄──── SubComponent
        │
        ├─ State Management
        │  ├─ activeTab: string
        │  ├─ isSaving: boolean
        │  ├─ error: string | null
        │  └─ formData: Partial<Product>
        │
        ├─ Validation
        │  ├─ SKU Validation (real-time)
        │  ├─ Required Fields Check
        │  └─ Duplicate SKU Check
        │
        ├─ SheetContent (Drawer)
        │  ├─ SheetHeader (Sticky)
        │  │  ├─ Title
        │  │  └─ Close Button [×]
        │  │
        │  ├─ ScrollArea (Scrollable)
        │  │  ├─ StepIndicator SubComponent
        │  │  │  └─ Progress Bar (1/2/3)
        │  │  │
        │  │  ├─ Error Alert (if error)
        │  │  │
        │  │  └─ Tabs
        │  │     ├─ TabsList (Basic | SEO | Config)
        │  │     │
        │  │     ├─ TAB 1: Basic Info
        │  │     │  ├─ Category Select
        │  │     │  ├─ Name Input
        │  │     │  ├─ Series Input
        │  │     │  ├─ SKU Input + Validation
        │  │     │  ├─ Part Number Input
        │  │     │  ├─ Description Textarea
        │  │     │  └─ Pricing Toggle
        │  │     │
        │  │     ├─ TAB 2: SEO
        │  │     │  ├─ Meta Title Input
        │  │     │  ├─ Meta Description Textarea
        │  │     │  └─ Keywords Input (tagable)
        │  │     │
        │  │     └─ TAB 3: Configuration
        │  │        └─ ConfigurationOptions (x5)
        │  │           ├─ WG Sizes (checkboxes)
        │  │           ├─ Materials (checkboxes)
        │  │           ├─ Geometries (checkboxes)
        │  │           ├─ Finishes (checkboxes)
        │  │           └─ Paints (checkboxes)
        │  │
        │  └─ SheetFooter (Sticky)
        │     ├─ Cancel Button
        │     └─ Save Button (with loading state)
        │
        └─ Event Handlers
           ├─ handleSave()
           ├─ handleClose()
           ├─ handleNameChange()
           └─ toggleConfiguration()
```

---

## 3. Data Flow Diagram

```
┌──────────────────────────────┐
│   Initial Page Load          │
└──────────────────┬───────────┘
                   │
                   ▼
        ┌────────────────────┐
        │   useEffect()      │
        │   deps: [loadData] │
        └────────┬───────────┘
                 │
                 ▼
      ┌─────────────────────────┐
      │ loadData()              │
      │ Promise.all([           │
      │  /api/admin/products,   │
      │  /api/admin/categories  │
      │ ])                      │
      └────────┬────────────────┘
               │
        ┌──────┴──────┐
        ▼             ▼
    ┌────┐        ┌──────────┐
    │ ✓  │        │getCategs │
    │GET │        │__________│
    │Prod│        │setCategor│
    │____│        │ies()     │
    │seta│        └──────────┘
    │Prod│
    │ucts│
    └────┘
        │
        ▼
 ┌─────────────────────────────┐
 │ products[] & categories[]   │
 │ rendered in UI              │
 └────────────┬────────────────┘
              │
              ▼ User interaction
      ┌───────────────────┐
      │ USER ACTIONS      │
      └─────────┬─────────┘
    │           │             │
 Search/   Edit/Add       Delete
 Filter    Product        Product
    │           │             │
    ▼           ▼             ▼
 Filter   Open Drawer   Confirmation
 Local    &Populate    Modal (Cancel/
 Array    Form Data       Confirm)
    │           │             │
    │    ┌──────┘             │
    │    ▼                    │
    │ ┌──────────────────┐   │
    │ │Form Editing      │   │
    │ ├──────────────────┤   │
    │ │Type in Skills    │   │
    │ │→ Real-time       │   │
    │ │  validation      │   │
    │ │  (SKU check)     │   │
    │ │→ Show error if   │   │
    │ │  duplicate       │   │
    │ │→ Green check if  │   │
    │ │  available       │   │
    │ └──────────────────┘   │
    │         │              │
    │         ▼              │
    │   User clicks Save     │
    │         │              │
    └────────┬┴──────────────┘
             │
             ▼
    ┌──────────────────────┐
    │ Validation           │
    │ ├─ Required fields?  │
    │ ├─ Valid SKU?        │
    │ └─ Valid email?      │
    └────────┬─────────────┘
             │
        ┌────┴────┐
        │          │
    ✓ERROR (show)  ✓OK
        │          │
        │          ▼
        │   ┌────────────────┐
        │   │POST/api/admin/ │
        │   │products        │
        │   │{action: create}│
        │   │{product: {...}}│
        │   └────────┬───────┘
        │            │
        │            ▼
        │   ┌──────────────┐
        │   │ API Response │
        │   │ 200 = Success│
        │   │ 400 = Error  │
        │   └──────┬───────┘
        │          │
        │          ▼
        │    loadData()
        │    [Reload table]
        │          │
        │          ▼
        │    Drawer closes
        │    Success toast
        │
        └──────────────►
                      [End]
```

---

## 4. Component Integration Points

```
ProductsAdminPageOptimized
│
├─ Passes Props to ProductTableEnhanced
│  │
│  ├─ products: Product[]
│  ├─ categories: Category[]
│  ├─ onEdit: (product) => void
│  ├─ onDelete: (id) => void
│  └─ isLoading: boolean
│
├─ Receives Events from ProductTableEnhanced
│  │
│  ├─ onEdit → setEditingProduct() + setShowDrawer(true)
│  │
│  └─ onDelete → deleteProduct(id) → loadData()
│
├─ Passes Props to ProductFormDrawer
│  │
│  ├─ isOpen: boolean
│  ├─ onOpenChange: (open) => void
│  ├─ product: Product | null
│  ├─ categories: Category[]
│  ├─ allProducts: Product[]
│  └─ onSave: (data) => Promise<void>
│
└─ Receives Events from ProductFormDrawer
   │
   ├─ onOpenChange(false) → setShowDrawer(false)
   │
   └─ onSave() → saveProduct() → loadData() → setShowDrawer(false)
```

---

## 5. State Management Flow

```
ProductsAdminPageOptimized
│
├─ useState<Product[]> products
│  └─ Updated by: loadData()
│     Used in: ProductTableEnhanced, ProductFormDrawer
│
├─ useState<Category[]> categories
│  └─ Updated by: loadData()
│     Used in: ProductTableEnhanced, ProductFormDrawer
│
├─ useState<boolean> loading
│  └─ Updated by: loadData()
│     Used in: ProductTableEnhanced (loading spinner)
│
├─ useState<Product|null> editingProduct
│  ├─ Set to: null (add), product (edit)
│  └─ Used in: ProductFormDrawer (populate form)
│
├─ useState<boolean> showDrawer
│  ├─ Updated by: handleAddProduct(), handleEditProduct(), resetForm()
│  └─ Used in: ProductFormDrawer (controls open/close)
│
├─ useState<string> searchTerm
│  ├─ Updated by: Search input onChange
│  └─ Used in: filteredProducts calculation
│
└─ useState<string> selectedCategory
   ├─ Updated by: Category filter onChange
   └─ Used in: filteredProducts calculation
       │
       └─ Computed: filteredProducts = products.filter(...)
          Used in: ProductTableEnhanced


ProductFormDrawer (Internal State)
│
├─ useState<string> activeTab
│  ├─ Values: "basic" | "seo" | "config"
│  └─ Used in: Tabs component (display correct tab)
│
├─ useState<boolean> isSaving
│  ├─ Set during: onSave() execution
│  └─ Used in: Save button (disable + loading spinner)
│
├─ useState<string|null> error
│  ├─ Set by: Validation failures, API errors
│  └─ Used in: Error Alert display
│
└─ useState<Partial<Product>> formData
   ├─ Structure: { name, slug, sku, ..., configuration: {...} }
   └─ Updated by: All form inputs (onChange handlers)
```

---

## 6. API Contract Diagram

```
┌─────────────────────────────────────────────────────┐
│ GET /api/admin/products                            │
├─────────────────────────────────────────────────────┤
│ Response: Product[]                                │
│                                                     │
│ Product {                                          │
│   id: uuid,                                        │
│   categoryId: uuid,                                │
│   name: string,                                    │
│   slug: string,                                    │
│   seriesNo: string,                               │
│   sku: string,                                    │
│   images: string[],                               │
│   pricingEnabled: boolean,                        │
│   metaTitle?: string,                             │
│   metaDescription?: string,                       │
│   keywords?: string[],                            │
│   configuration: {                                │
│     wgSizes: string[],                           │
│     materials: string[],                         │
│     geometries: string[],                        │
│     finishes: string[],                          │
│     paints: string[]                             │
│   },                                              │
│   createdAt: ISO string,                         │
│   updatedAt: ISO string                          │
│ }                                                 │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ GET /api/admin/categories                          │
├─────────────────────────────────────────────────────┤
│ Response: Category[]                               │
│                                                     │
│ Category {                                         │
│   id: uuid,                                       │
│   name: string,                                   │
│   slug: string,                                   │
│   description: string,                            │
│   image: string (URL),                            │
│   createdAt: ISO string,                         │
│   updatedAt: ISO string                          │
│ }                                                 │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ POST /api/admin/products                           │
├─────────────────────────────────────────────────────┤
│ Request Body:                                      │
│                                                     │
│ {                                                  │
│   action: "create" | "update" | "delete",        │
│   product?: Product,      // For create/update   │
│   productId?: string      // For delete          │
│ }                                                 │
│                                                     │
│ Response: 200 OK { success: true }                │
│ Error: 400/500 { error: "message" }              │
└─────────────────────────────────────────────────────┘
```

---

## 7. User Interaction Flows

### Flow 1: Add New Product
```
1. User clicks "+ Add Product" button
   ↓
2. handleAddProduct() called
   ├─ setEditingProduct(null)    // No existing product data
   └─ setShowDrawer(true)        // Open drawer
   ↓
3. ProductFormDrawer renders with:
   ├─ Title: "Add New Product"
   ├─ product = null (empty form)
   └─ All form fields empty
   ↓
4. User fills form across 3 tabs:
   ├─ Tab 1: Basic info (name, SKU, etc)
   │  └─ Real-time SKU validation
   ├─ Tab 2: SEO settings
   ├─ Tab 3: Configuration options
   ↓
5. User clicks "Create Product"
   ├─ Validation: Check all required fields
   ├─ Validation: Check SKU not duplicate
   ↓ (If errors, show inline alert, return)
   ├─ API Call: POST /api/admin/products
   │  └─ { action: "create", product: {...} }
   ↓
6. Success Response:
   ├─ loadData() → Rehresh table
   ├─ setShowDrawer(false) → Close drawer
   ├─ Toast notification: "Product added successfully"
   ↓
7. Table updates with new product
```

### Flow 2: Edit Existing Product
```
1. User clicks Edit button on table row
   ↓
2. handleEditProduct(product) called
   ├─ setEditingProduct(product)  // Populate form
   └─ setShowDrawer(true)         // Open drawer
   ↓
3. ProductFormDrawer renders with:
   ├─ Title: "Edit Product"
   ├─ product = selected product (form pre-filled)
   └─ All fields contain current values
   ↓
4. User modifies form fields:
   ├─ SKU validation ignores current product
   └─ Only checks against OTHER products
   ↓
5. User clicks "Update Product"
   ├─ Validation: Check all required fields
   ├─ Validation: Check SKU not duplicate (excluding self)
   ↓ (If errors, show inline alert, return)
   ├─ API Call: POST /api/admin/products
   │  └─ { action: "update", product: {...} }
   ↓
6. Success Response:
   ├─ loadData() → Refresh table
   ├─ setShowDrawer(false) → Close drawer
   ├─ Toast notification: "Product updated successfully"
   ↓
7. Table updates with modified product
```

### Flow 3: Delete Product
```
1. User hoveri over table row
   ↓
2. Action menu (⋮) becomes visible
   ↓
3. User clicks menu, selects "Delete"
   ↓
4. JavaScript confirm() dialog:
   "Delete this product? This action cannot be undone."
   ↓
5A. User clicks Cancel → Do nothing
   ↓
5B. User clicks OK → Continue
   ├─ API Call: POST /api/admin/products
   │  └─ { action: "delete", productId: "uuid" }
   ↓
6. Success Response:
   ├─ loadData() → Refresh table
   ├─ Toast notification: "Product deleted successfully"
   ↓
7. Product removed from table
```

### Flow 4: Search & Filter
```
1. User types in Search input → setSearchTerm(value)
   ↓
2. filteredProducts = products.filter(p =>
     p.name.includes(searchTerm) OR
     p.sku.includes(searchTerm) OR
     p.seriesNo.includes(searchTerm)
   )
   ↓
3. ProductTableEnhanced re-renders with filtered list
   ↓
4. Results stats badge updates: "Showing 5 of 100"
   
---

1. User selects category in filter → setSelectedCategory(id)
   ↓
2. filteredProducts = products.filter(p =>
     categoryId === selected OR selected === "all"
   )
   ↓
3. ProductTableEnhanced re-renders with filtered list
   ↓
4. Results stats badge updates

---

1. Search + Filter are combined:
   filteredProducts = products.filter(p =>
     (matches search AND matches category)
   )
```

---

## 8. Error Handling Flows

```
┌──────────────────────────┐
│ User Action              │
└────────────┬─────────────┘
             │
             ▼
    ┌────────────────────┐
    │ Validation Check   │
    └────────┬───────────┘
             │
     ┌───────┴───────┐
     │               │
  ERROR            ✓OK
     │               │
     ▼               ▼
┌─────────┐   ┌──────────┐
│ Show    │   │ API Call │
│ Inline  │   └────┬─────┘
│ Alert   │        │
│         │   ┌────┴────┐
│         │   │          │
│         │  ERROR      ✓OK
│         │   │          │
│         │   ▼          ▼
│         │┌────────┐  Success
│         ││ Toast  │
│         ││ Error  │
│         │└────────┘
└─────────┘

Validation Errors (Inline Alert, Red box):
├─ "Name and Category are required"
├─ "SKU is required"
├─ "SKU already exists. Please use a different SKU."
├─ "Invalid email format"
└─ (Custom error messages)

API Errors (Toast Notification):
├─ "Failed to save product"
├─ "Failed to delete product"
├─ "Failed to load data"
└─ (Server error messages)

Success Notifications (Toast):
├─ "Product added successfully"
├─ "Product updated successfully"
└─ "Product deleted successfully"
```

---

## 9. Responsive Design Layout

```
MOBILE (w-full)
┌───────────────────┐
│ Products & ...    │
│ Admin > Products  │
├───────────────────┤
│ [Search Input]    │
│ [Category ▼]      │
│ [Add Button]      │
├───────────────────┤
│ Products (1)      │
├───────────────────┤
│ ┌─────────────┐   │
│ │Product Name │   │
│ │WR90/SKU-001 │   │
│ │Waveguides   │…  │
│ └─────────────┘   │
│ ┌─────────────┐   │
│ │Product Name │   │
│ │WR62/SKU-002 │   │
│ │Couplers     │…  │
│ └─────────────┘   │
│                   │
│ Table scrolls     │
│ horizontally -->  │
└───────────────────┘

TABLET (sm: 640px and above)
┌─────────────────────────────┐
│ Products & Categories       │
│ Admin > Products            │
├─────────────────────────────┤
│ [Search] [Category] [Add Prod]
├─────────────────────────────┤
│ Showing 15 of 100   [Badge] │
├──────────────────────────────
│ ┌─────────────────────────┐ │
│ │ Product │ SKU │ ...│ Act│ │
│ ├─────────────────────────┤ │
│ │ ...                     │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘

DESKTOP (lg: 1024px and above)
┌───────────────────────────────────────────────┐
│ Products & Categories                         │
│ Admin > Products                              │
├───────────────────────────────────────────────┤
│ [Search Input]    [Category ▼] [Add Product] │
├───────────────────────────────────────────────┤
│ Showing 25 of 100 products | All categories │
├────────────────────────────────────────────────
│ ┌──────────────────────────────────────────┐ │
│ │ Product │Series/SKU│Category│Status│Img│A│ │
│ ├──────────────────────────────────────────┤ │
│ │ Product A │WR90... │Waveguide│●Active│ │ │
│ ├──────────────────────────────────────────┤ │
│ │ Product B │WR62... │Coupler  │●Disab│ │ │
│ ├──────────────────────────────────────────┤ │
│ │ ... (more rows visible) ...              │ │
│ └──────────────────────────────────────────┘ │
└───────────────────────────────────────────────┘
```

---

## 10. Real-Time SKU Validation Logic

```
User types in SKU Input
│
▼
onChange event → setFormData({...formData, sku: newValue})
│
▼
useMemo(() => {
  const isDuplicate = existingSKUs.includes(sku)
  return isDuplicate
}, [sku, existingSKUs])
│
▼ Dependency: existingSKUs (from allProducts excluding current)
│
useMemo(() => {
  return allProducts
    .filter(p => p.id !== product?.id)  // Exclude editing product
    .map(p => p.sku)
}, [allProducts, product?.id])
│
▼ Re-evaluate on each keystroke
│
┌──────────────────────────────────────┐
│ SKUValidationStatus Component        │
├──────────────────────────────────────┤
│                                      │
│ If SKU is empty:                    │
│ → Show nothing                      │
│                                      │
│ If SKU is in existingSKUs:          │
│ → Show Red box:                     │
│   [⚠] SKU already exists            │
│                                      │
│ If SKU is NOT in existingSKUs:      │
│ → Show Green box:                   │
│   [✓] SKU available                 │
│                                      │
└──────────────────────────────────────┘
```

---

## Summary

This architecture provides:

✅ **Clear separation of concerns** - Each component has specific responsibility
✅ **Unidirectional data flow** - Props down, events up
✅ **Real-time feedback** - Validation as you type
✅ **Robust error handling** - Both validation and API errors covered
✅ **Mobile responsive** - Works on all screen sizes
✅ **Accessible** - Keyboard navigation, screen reader support
✅ **Performant** - Memoized computations, optimized renders
✅ **Maintainable** - Clear component structure, well-organized

