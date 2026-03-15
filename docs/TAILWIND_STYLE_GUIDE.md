# Admin Dashboard - Tailwind CSS Style Guide & Components

## Visual Component Library

This guide shows all the Tailwind patterns used in the optimized Product Admin Dashboard with black & white theme.

---

## 1. Buttons & CTAs

### Primary Button (Black Background)
```tsx
<Button className="bg-black hover:bg-gray-900 text-white rounded-lg px-4 py-2 font-medium">
  <Plus className="w-4 h-4 mr-2" />
  Add Product
</Button>
```
**Tailwind**: `bg-black hover:bg-gray-900 text-white rounded-lg`
**Use**: Main CTAs, form submission, critical actions
**States**:
- Default: Black background
- Hover: Darker gray
- Active: Even darker
- Disabled: Gray-400 (opacity-50)

### Secondary Button (Border)
```tsx
<Button className="border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg px-4 py-2">
  Cancel
</Button>
```
**Tailwind**: `border border-gray-300 bg-white hover:bg-gray-50 text-gray-700`
**Use**: Cancel, less critical actions
**States**:
- Default: White with gray border
- Hover: Light gray background
- Active: Medium gray background

### Ghost Button (No Fill)
```tsx
<Button className="hover:bg-gray-100 text-gray-600 rounded">
  <MoreVertical className="w-4 h-4" />
</Button>
```
**Tailwind**: `bg-transparent hover:bg-gray-100 text-gray-600 rounded`
**Use**: Menu triggers, secondary actions
**States**:
- Default: Transparent
- Hover: Light gray fill
- Active: Medium gray

---

## 2. Form Elements

### Input Field with Label
```tsx
<div className="space-y-2">
  <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
    Product Name *
  </Label>
  <Input
    placeholder="e.g., NARDA WR-62 Coupler"
    className="border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
  />
</div>
```
**Tailwind Components**:
- Label: `text-xs font-semibold text-gray-700 uppercase tracking-wide`
- Input: `border border-gray-300 rounded-lg text-sm`
- Focus: `focus:ring-2 focus:ring-black focus:border-transparent`

### Monospace Input (for SKU/Series)
```tsx
<Input
  value={formData.sku}
  className="border border-gray-300 rounded-lg text-sm font-mono"
/>
```
**Tailwind**: `font-mono` ensures consistent character width for scanning
**Visual**: `SKU-WR62-001` aligns vertically much better than sans-serif

### Textarea
```tsx
<Textarea
  placeholder="Product description..."
  className="border border-gray-300 rounded-lg text-sm resize-none"
  rows={4}
/>
```
**Tailwind**: `border border-gray-300 rounded-lg resize-none`
**Note**: `resize-none` prevents user from expanding (use `rows` for height)

### Select Dropdown
```tsx
<Select value={selectedValue} onValueChange={setValue}>
  <SelectTrigger className="w-full lg:w-[220px] border border-gray-300 rounded-lg bg-white text-sm">
    <SelectValue placeholder="Choose option..." />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
  </SelectContent>
</Select>
```
**Tailwind**: `border border-gray-300 rounded-lg bg-white text-sm`
**Responsive**: `w-full lg:w-[220px]` (full width on mobile, fixed on desktop)

---

## 3. Badges & Status Indicators

### Status Active (Black)
```tsx
<div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-black text-white border border-black">
  <span className="w-1.5 h-1.5 rounded-full bg-white mr-1.5" />
  Active
</div>
```
**Tailwind**: `px-2.5 py-1 rounded-full text-xs font-medium bg-black text-white`
**Icon**: White dot = active state (semantic)

### Status Disabled (Gray)
```tsx
<div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-200 text-gray-800 border border-gray-300">
  <span className="w-1.5 h-1.5 rounded-full bg-gray-500 mr-1.5" />
  Disabled
</div>
```
**Tailwind**: `px-2.5 py-1 rounded-full text-xs font-medium bg-gray-200 text-gray-800`
**Icon**: Gray dot = disabled state

### Keyword Badge (Removable)
```tsx
<div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-200 text-gray-800 text-xs">
  waveguide
  <X className="w-3 h-3 cursor-pointer hover:text-gray-900" />
</div>
```
**Tailwind**: `px-2 py-1 rounded bg-gray-200 text-gray-800 text-xs`
**Interaction**: X icon clickable to remove

### Category Badge (Gray Pill)
```tsx
<span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700">
  Waveguides
</span>
```
**Tailwind**: `px-2.5 py-1 rounded bg-gray-100 text-gray-700 text-xs font-medium`

### Results Badge (Right-aligned)
```tsx
<Badge variant="outline" className="text-xs px-3 py-1 border-gray-300 text-gray-700">
  25 Results
</Badge>
```
**Tailwind**: `text-xs px-3 py-1 border-gray-300 text-gray-700`

---

## 4. Typography

### Page Heading
```tsx
<h1 className="text-3xl font-bold text-gray-900">
  Products & Categories
</h1>
```
**Tailwind**: `text-3xl font-bold text-gray-900`
**Use**: Main page title

### Section Heading
```tsx
<h2 className="text-lg font-semibold text-gray-900">
  All Products
</h2>
```
**Tailwind**: `text-lg font-semibold text-gray-900`
**Use**: Card titles, section headers

### Subtitle
```tsx
<p className="text-gray-600 text-sm mt-1">
  Manage your complete product catalog
</p>
```
**Tailwind**: `text-sm text-gray-600 mt-1`
**Use**: Page descriptions, secondary info

### Body Text
```tsx
<p className="text-sm text-gray-700">
  Regular paragraph text
</p>
```
**Tailwind**: `text-sm text-gray-700`
**Use**: Form instructions, regular content

### Helper Text
```tsx
<span className="text-xs text-gray-500 mt-0.5">
  Showing 25 of 100 products
</span>
```
**Tailwind**: `text-xs text-gray-500`
**Use**: Metadata, optional information

### Monospace (Code/SKU)
```tsx
<code className="bg-gray-100 px-2 py-0.5 rounded text-xs font-mono">
  SKU-WR62-001
</code>
```
**Tailwind**: `font-mono bg-gray-100 px-2 py-0.5 rounded text-xs`
**Use**: Product codes, technical data

---

## 5. Cards & Containers

### Standard Card
```tsx
<Card className="bg-white border border-gray-200 shadow-none rounded-lg">
  <CardHeader className="border-b border-gray-200 pb-4">
    <CardTitle>All Products</CardTitle>
  </CardHeader>
  <CardContent className="pt-6">
    {/* Content */}
  </CardContent>
</Card>
```
**Tailwind**:
- Card: `bg-white border border-gray-200 shadow-none rounded-lg`
- Header: `border-b border-gray-200 pb-4`
- Content: `pt-6`

### Info Box (Blue)
```tsx
<div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
  <p className="text-xs text-blue-700">
    Optimize your product for search engines
  </p>
</div>
```
**Tailwind**: `bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700`
**Use**: Informational messages, tips

### Warning Box (Yellow)
```tsx
<div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
  <p className="text-xs text-yellow-800">
    Select all specifications applicable
  </p>
</div>
```
**Tailwind**: `bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-800`
**Use**: Warnings, important notices

### Error Alert (Red)
```tsx
<Alert className="bg-red-50 border border-red-200 text-red-700">
  <AlertCircle className="w-4 h-4" />
  <AlertDescription>SKU already exists. Use a different SKU.</AlertDescription>
</Alert>
```
**Tailwind**: `bg-red-50 border border-red-200 text-red-700`
**Use**: Error messages, validation failures

---

## 6. Table Styling

### Table Header
```tsx
<TableHeader>
  <TableRow className="bg-gray-50 border-b border-gray-200 hover:bg-gray-50">
    <TableHead className="h-10 px-4 py-2 text-xs font-semibold text-gray-700 uppercase tracking-wide">
      Column
    </TableHead>
  </TableRow>
</TableHeader>
```
**Tailwind**:
- Row: `bg-gray-50 border-b border-gray-200`
- Header: `text-xs font-semibold text-gray-700 uppercase tracking-wide`

### Table Body (Compact Rows)
```tsx
<TableBody>
  {products.map((product, idx) => (
    <TableRow 
      key={product.id}
      className={cn(
        "border-b border-gray-200 hover:bg-gray-50",
        idx % 2 === 0 ? "bg-white" : "bg-gray-50"
      )}
    >
      <TableCell className="px-4 py-2.5 text-sm text-gray-800">
        {product.name}
      </TableCell>
    </TableRow>
  ))}
</TableBody>
```
**Tailwind**:
- Row: `py-2.5` (compact), `hover:bg-gray-50`, alternating background
- Cell: `px-4 py-2.5 text-sm text-gray-800`
- Borders: `border-b border-gray-200`

### Multi-line Cell (Product Name + Description)
```tsx
<TableCell className="px-4 py-2.5">
  <div className="flex flex-col">
    <span className="font-semibold text-gray-900">{product.name}</span>
    <span className="text-xs text-gray-500 mt-0.5">{product.partNumber}</span>
  </div>
</TableCell>
```
**Tailwind**: `flex flex-col font-semibold text-xs text-gray-500 mt-0.5`

---

## 7. Tabs & Navigation

### Tab List
```tsx
<TabsList className="bg-gray-100 border border-gray-200 rounded-lg p-1">
  <TabsTrigger 
    value="products"
    className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded px-4 py-2 text-sm font-medium"
  >
    <Package className="w-4 h-4 mr-2" />
    Products
  </TabsTrigger>
</TabsList>
```
**Tailwind**:
- List: `bg-gray-100 border border-gray-200 rounded-lg p-1`
- Trigger: `data-[state=active]:bg-white px-4 py-2 text-sm font-medium`
- Active: White background with shadow

### Breadcrumb
```tsx
<nav className="flex items-center gap-1 text-sm">
  <span className="text-gray-600 hover:text-black cursor-pointer">Admin</span>
  <span className="text-gray-400">/</span>
  <span className="font-semibold text-black">Products</span>
</nav>
```
**Tailwind**: `gap-1 text-sm hover:text-black cursor-pointer text-gray-600`
**Interaction**: Hover reveals clickability

---

## 8. Loading & Empty States

### Loading Spinner
```tsx
<div className="flex items-center justify-center py-12">
  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black" />
  <span className="ml-3 text-gray-600">Loading products...</span>
</div>
```
**Tailwind**: `animate-spin rounded-full h-8 w-8 border-b-2 border-black`

### Empty State
```tsx
<div className="text-center py-16">
  <AlertCircle className="w-6 h-6 text-gray-400 mx-auto mb-4" />
  <p className="text-gray-600 text-sm">No products found</p>
</div>
```
**Tailwind**: `text-center py-16 w-6 h-6 text-gray-400 mx-auto mb-4`

---

## 9. Toolbar Section

### Search + Filter Toolbar
```tsx
<div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
  <div className="flex flex-col gap-3 lg:flex-row lg:gap-4 flex-1">
    {/* Search */}
    <div className="relative flex-1 max-w-md">
      <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
      <Input className="pl-10 border border-gray-300 rounded-lg" />
    </div>
    
    {/* Filter */}
    <Select>
      <SelectTrigger className="w-full lg:w-[220px]" />
    </Select>
  </div>
  
  {/* Button */}
  <Button className="bg-black text-white w-full lg:w-auto">
    <Plus className="w-4 h-4 mr-2" />
    Add
  </Button>
</div>
```
**Tailwind**:
- Container: `flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between`
- Search: `relative flex-1 max-w-md`, icon positioned `absolute left-3 top-2.5`
- Responsive: Full width on mobile, fixed on `lg:`

### Stats Line
```tsx
<div className="flex items-center justify-between px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
  <div>
    <p className="text-sm font-medium">Showing <span className="font-bold">25</span> of <span className="font-bold">100</span></p>
    <p className="text-xs text-gray-500 mt-1">All categories</p>
  </div>
  <Badge>25 Results</Badge>
</div>
```
**Tailwind**: `px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg`

---

## 10. Drawer Specific

### Sticky Header
```tsx
<SheetHeader className="border-b border-gray-200 pb-4 mb-0">
  <div className="flex items-center justify-between">
    <div>
      <h2 className="text-lg font-semibold text-gray-900">Add New Product</h2>
      <p className="text-xs text-gray-500 mt-1">Create a new product in 3 steps</p>
    </div>
    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-gray-100">
      <X className="w-4 h-4" />
    </Button>
  </div>
</SheetHeader>
```
**Tailwind**: `border-b border-gray-200 pb-4 sticky top-0 bg-white z-10`

### Step Indicator
```tsx
<div className="flex items-center gap-2 mb-4">
  <span className="text-xs font-semibold text-gray-600">STEP</span>
  <div className="flex items-center gap-1">
    <div className="h-1 w-3 rounded-full bg-black" />
    <div className="h-1 w-2 rounded-full bg-gray-300" />
    <div className="h-1 w-2 rounded-full bg-gray-300" />
  </div>
  <span className="text-xs font-semibold">1 of 3</span>
</div>
```
**Tailwind**: `h-1 rounded-full`, filled `w-3 bg-black`, empty `w-2 bg-gray-300`

### Sticky Footer
```tsx
<SheetFooter className="border-t border-gray-200 pt-4 bg-white sticky bottom-0">
  <Button variant="outline" className="border-gray-300">Cancel</Button>
  <Button className="bg-black text-white">Save Product</Button>
</SheetFooter>
```
**Tailwind**: `border-t border-gray-200 pt-4 sticky bottom-0 bg-white`

---

## 11. Color Palette Quick Reference

| Shade | Value | Tailwind | Use |
|-------|-------|----------|-----|
| Black | #000000 | `bg-black bg-black/50` | Primary CTA, text |
| White | #FFFFFF | `bg-white text-white` | Background, contrast |
| Gray-50 | #F9FAFB | `bg-gray-50` | Subtle backgrounds |
| Gray-100 | #F3F4F6 | `bg-gray-100` | Input backgrounds |
| Gray-200 | #E5E7EB | `bg-gray-200 border-gray-200` | Disabled, dividers |
| Gray-300 | #D1D5DB | `border-gray-300` | Input borders |
| Gray-400 | #9CA3AF | `text-gray-400` | Subtle icons |
| Gray-500 | #6B7280 | `text-gray-500` | Helper text |
| Gray-600 | #4B5563 | `text-gray-600` | Secondary text |
| Gray-700 | #374151 | `text-gray-700` | Body text |
| Gray-800 | #1F2937 | `text-gray-800` | Badges text |
| Gray-900 | #111827 | `text-gray-900` | Primary text |
| Green | #10B981 | `text-green-600 bg-green-50` | Success, validation |
| Red | #EF4444 | `text-red-600 bg-red-50` | Error, delete |
| Blue | #3B82F6 | `text-blue-600 bg-blue-50` | Info, help |
| Yellow | #F59E0B | `text-yellow-700 bg-yellow-50` | Warning |

---

## 12. Responsive Breakpoints

### Mobile-First Approach
```tsx
<div className="w-full lg:w-[220px]">
  {/* Full width on mobile (default) */}
  {/* Fixed width on lg screens */}
</div>

<div className="flex flex-col gap-4 lg:flex-row lg:items-center">
  {/* Stack on mobile, row on lg */}
</div>

<div className="text-sm lg:text-base">
  {/* Smaller on mobile, larger on lg */}
</div>
```

**Breakpoints**:
- `sm`: 640px (tablets)
- `md`: 768px
- `lg`: 1024px (desktops)
- `xl`: 1280px (large desktops)

---

## 13. Common Spacing Values

| Class | Pixels | Use |
|-------|--------|-----|
| `px-2 py-2` | 8px | Tight buttons, small badges |
| `px-3 py-2` | 12px/8px | Default buttons |
| `px-4 py-2.5` | 16px/10px | Table cells, default |
| `px-6 py-4` | 24px/16px | Card padding |
| `space-y-2` | 8px gap | Tight form groups |
| `space-y-4` | 16px gap | Standard form spacing |
| `space-y-6` | 24px gap | Section spacing |
| `gap-2` | 8px | Tight item gaps |
| `gap-4` | 16px | Standard gaps |
| `gap-6` | 24px | Large gaps |

---

## 14. Shadow & Elevation

```tsx
// No shadow (preferred for clean look)
className="shadow-none"

// Light shadow (cards, modals)
className="shadow-sm"

// Medium shadow
className="shadow-md"

// For drawer/modal overlay
<div className="fixed inset-0 bg-black/50" />  // 50% opacity black
```

---

## 15. Transitions & Animations

```tsx
// Hover state transition
className="transition-colors hover:bg-gray-50"

// Loading spinner
className="animate-spin"

// Drawer slide-in (built-in from vaul library)
<SheetContent side="right" className="..." />

// Focus ring animation
className="focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-0"
```

---

## Quick Copy-Paste Snippets

### Complete Form Field
```tsx
<div className="space-y-2">
  <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
    Field Label *
  </Label>
  <Input
    placeholder="Placeholder text"
    className="border border-gray-300 rounded-lg text-sm"
  />
</div>
```

### Complete Button Set
```tsx
<div className="flex gap-2">
  <Button variant="outline" className="border-gray-300">
    Cancel
  </Button>
  <Button className="bg-black hover:bg-gray-900 text-white">
    Save
  </Button>
</div>
```

### Complete Status Badge
```tsx
<div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-black text-white border border-black">
  <span className="w-1.5 h-1.5 rounded-full bg-white mr-1.5" />
  Active
</div>
```

### Complete Error Alert
```tsx
<Alert className="bg-red-50 border border-red-200 text-red-700">
  <AlertCircle className="w-4 h-4" />
  <AlertDescription>
    Error message goes here
  </AlertDescription>
</Alert>
```

---

## Color Examples in Context

### Full Component Stack
```tsx
<Card className="bg-white border border-gray-200 rounded-lg">
  <CardHeader className="border-b border-gray-200 pb-4">
    <CardTitle className="text-lg font-semibold text-gray-900">
      Products
    </CardTitle>
    <p className="text-sm text-gray-600 mt-1">Manage your products</p>
  </CardHeader>
  
  <CardContent className="pt-6 space-y-4">
    <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
      <span className="text-sm font-medium text-gray-700">
        Active Products
      </span>
      <Badge className="bg-black text-white">
        <span className="w-1.5 h-1.5 rounded-full bg-white mr-1.5 inline-block" />
        25
      </Badge>
    </div>
  </CardContent>
</Card>
```

---

## Final Notes

✅ **Consistency**: All components use the same color and spacing system
✅ **Accessibility**: High contrast (black on white = AAA compliant)
✅ **Flexibility**: Utility classes allow quick modifications
✅ **Responsive**: Mobile-first approach with `lg:` breakpoints
✅ **Performance**: No custom CSS, all Tailwind utilities (minimal CSS)

For questions or to modify these patterns, refer to:
- `docs/PRODUCT_ADMIN_OPTIMIZATION.md` - Full design system
- `components/admin/product-table-enhanced.tsx` - Table implementation
- `components/admin/product-form-drawer.tsx` - Drawer implementation
