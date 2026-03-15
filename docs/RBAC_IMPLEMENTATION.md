# Role-Based Access Control (RBAC) Implementation Guide

## Overview

The Product Admin Dashboard now includes a comprehensive role-based access control (RBAC) system that restricts features based on user roles. This guide explains the implementation, usage, and integration of the RBAC system.

## Architecture

### Role Hierarchy

The system defines 4 roles with increasing levels of access:

```
Viewer (read-only)
  ↓
Editor (create/edit)
  ↓
Manager (+ analytics, export)
  ↓
Admin (full access)
```

### Permission Matrix

| Permission | Admin | Manager | Editor | Viewer |
|-----------|-------|---------|--------|--------|
| **canView** | ✅ | ✅ | ✅ | ✅ |
| **canCreate** | ✅ | ✅ | ✅ | ❌ |
| **canEdit** | ✅ | ✅ | ✅ | ❌ |
| **canDelete** | ✅ | ❌ | ❌ | ❌ |
| **canViewAnalytics** | ✅ | ✅ | ❌ | ❌ |
| **canManageUsers** | ✅ | ❌ | ❌ | ❌ |
| **canExportData** | ✅ | ✅ | ❌ | ❌ |

---

## Core Components

### 1. **use-admin-role.ts** Hook

Location: `/hooks/use-admin-role.ts`

Provides centralized role permission management with 4 custom hooks:

#### `useAdminSession()`
Fetches current user session from `/api/admin/check-auth`

```typescript
const { session, loading, error } = useAdminSession()
// session: { userId, role: "admin" | "manager" | "editor" | "viewer", ... }
```

#### `useRolePermissions(role?)`
Returns permission object for a role (or current user if no role specified)

```typescript
const permissions = useRolePermissions("editor")
// { canView: true, canCreate: true, canEdit: true, ... }
```

#### `useCan(permission)`
Binary permission check (most common usage pattern)

```typescript
const canDelete = useCan("canDelete")
if (canDelete) {
  // Show delete button
}
```

#### `useLogout()`
Clears session and redirects to login

```typescript
const logout = useLogout()
logout() // Returns to /admin/login
```

### 2. **role-components.tsx** Components

Location: `/components/admin/role-components.tsx`

Reusable UI components for displaying role information and controlling access:

#### **RoleBadge**
Displays user's current role with color coding

```tsx
<RoleBadge /> 
// Output: "Role: Editor" in button-style badge
```

**Props:** None (uses session internally)

**Usage:** Display in header/toolbar to show current role

---

#### **PermissionGate**
Conditionally renders content based on allowed roles

```tsx
<PermissionGate 
  allowedRoles={["admin", "manager"]}
  fallback={<p>Feature unavailable for your role</p>}
>
  <SensitiveFeature />
</PermissionGate>
```

**Props:**
- `allowedRoles: AdminRole[]` - Array of roles that can access
- `fallback?: ReactNode` - Content to show if not permitted
- `showAlert?: boolean` - Show permission denied alert (default: true)

**Usage:** Wrap features/pages that require specific roles

---

#### **RestrictedAction**
Button wrapper that's disabled/hidden based on role

```tsx
<RestrictedAction
  allowedRoles={["admin"]}
  action="delete products"
  onClick={handleDelete}
>
  <Button>Delete</Button>
</RestrictedAction>
```

**Props:**
- `allowedRoles: AdminRole[]` - Roles that can perform action
- `action?: string` - Description of action (for tooltip)
- `onClick?: () => void` - Handler when clicked
- `className?: string` - Additional CSS classes

**Usage:** Wrap buttons for restricted actions

---

#### **RoleInfoCard**
Display user session details

```tsx
<RoleInfoCard />
// Shows: username, role badge, with styled card background
```

**Props:** None (uses session internally)

**Usage:** Admin dashboard, user menu, settings page

---

#### **FeatureLocked**
Small badge indicating feature requires higher role

```tsx
<FeatureLocked minRole="manager" size="sm" />
// Output: "🔒 For Manager+"
```

**Props:**
- `minRole: AdminRole` - Minimum role required
- `size?: "sm" | "md" | "lg"` - Badge size

**Usage:** Next to features that are role-restricted

---

## Integration in Components

### ProductTableEnhanced

The table now respects `canEdit` and `canDelete` permissions:

```typescript
// ActionMenu checks permissions
const canEdit = useCan("canEdit")
const canDelete = useCan("canDelete")

// If no permissions, shows locked icon
if (!canEdit && !canDelete) {
  return <Lock className="w-4 h-4" />
}

// Edit: disabled if !canEdit (with disabled state styling)
// Delete: only shown if canDelete
```

**Behavior by Role:**
- **Admin:** Both edit and delete visible
- **Manager:** Edit visible, delete hidden (shows "admin only" note)
- **Editor:** Edit visible, delete hidden
- **Viewer:** Locked icon, no actions available

---

### ProductFormDrawer

The form respects `canCreate` and `canEdit` permissions:

```typescript
const canCreate = useCan("canCreate")
const canEdit = useCan("canEdit")

// Form shows read-only alert if no permission
if (!canPerformAction) {
  return <Alert>Read-Only Mode</Alert>
}

// Save button disabled with "No Permission" state
<Button disabled={!canPerformAction}>
  {canPerformAction ? "Save" : "No Permission"}
</Button>

// SEO tab disabled for non-editors
<TabsTrigger disabled={!canEditSEO}>
  SEO <Lock className="w-3 h-3" />
</TabsTrigger>
```

**Behavior by Role:**
- **Admin:** Full access, all tabs enabled, save button active
- **Manager:** Same as Admin
- **Editor:** All tabs enabled, save button active
- **Viewer:** Read-only alert shown, all tabs disabled, save button locked

---

### ProductsAdminPageOptimized

The main page shows role badge and enforces create permissions:

```typescript
// Header displays role badge
<RoleBadge />

// Add Product button disabled if !canCreate
<Button disabled={!canCreate} onClick={handleAddProduct}>
  {canCreate ? "Add Product" : "No Permission"}
</Button>
```

**Behavior by Role:**
- **Admin/Manager/Editor:** "+ Add Product" button active
- **Viewer:** "+ Add Product" button disabled with lock icon

---

## Implementation Patterns

### Pattern 1: Permission Check with Fallback

```typescript
// In component
const canDelete = useCan("canDelete")

return (
  <div>
    {canDelete ? (
      <button onClick={deleteItem} className="bg-red-600">
        Delete
      </button>
    ) : (
      <div className="text-gray-400 cursor-not-allowed" title="Admin only">
        Delete
      </div>
    )}
  </div>
)
```

### Pattern 2: PermissionGate Wrapper

```typescript
// Entire feature behind permission gate
<PermissionGate allowedRoles={["admin", "manager"]}>
  <AnalyticsChart />
</PermissionGate>
```

### Pattern 3: Conditional Tab/Feature Visibility

```typescript
// In tabs, conditionally disable tabs based on role
const canViewSEO = useCan("canEdit")

<TabsList>
  <TabsTrigger value="basic">Basic</TabsTrigger>
  <TabsTrigger value="seo" disabled={!canViewSEO}>
    SEO {!canViewSEO && <Lock className="w-3 h-3" />}
  </TabsTrigger>
</TabsList>
```

### Pattern 4: Button State Management

```typescript
// Disable + show reason
<Button 
  disabled={!canCreate}
  title={!canCreate ? "Editor role required" : undefined}
  className={canCreate ? "bg-black" : "bg-gray-300 cursor-not-allowed"}
>
  {canCreate ? "Create" : "No Permission"}
</Button>
```

---

## API Integration

### Session Endpoint

Expected response from `/api/admin/check-auth`:

```json
{
  "authenticated": true,
  "userId": "user-123",
  "role": "editor",
  "email": "user@example.com",
  "name": "John Doe",
  "expiresAt": 1234567890
}
```

**Note:** The hook expects `role` field to be one of: `"admin" | "manager" | "editor" | "viewer"`

### Implementing Endpoint

```typescript
// app/api/admin/check-auth/route.ts
export async function GET(request: Request) {
  // Verify session from cookies/JWT
  const session = verifySession(request)
  
  if (!session) {
    return Response.json({ authenticated: false }, { status: 401 })
  }
  
  return Response.json({
    authenticated: true,
    userId: session.userId,
    role: session.role, // Must be one of 4 roles
    email: session.email,
    name: session.name,
    expiresAt: session.expiresAt
  })
}
```

---

## Testing Role-Based Access

### Manual Testing Checklist

- [ ] **Viewer Role**
  - [ ] Can see products in table (read-only)
  - [ ] Cannot click edit button (locked)
  - [ ] Cannot click delete button (locked)
  - [ ] Cannot click "+ Add Product" button
  - [ ] Form shows "Read-Only Mode" alert when opened

- [ ] **Editor Role**
  - [ ] Can click edit button and edit product
  - [ ] Cannot see delete option in action menu
  - [ ] Can click "+ Add Product" button
  - [ ] Can create new product
  - [ ] All form tabs enabled
  - [ ] Save button active

- [ ] **Manager Role**
  - [ ] Can create/edit products (same as Editor)
  - [ ] Still cannot delete products (shows "admin only")
  - [ ] Can access analytics features (if enabled)
  - [ ] Can export data (if enabled)

- [ ] **Admin Role**
  - [ ] Can perform all actions
  - [ ] Can delete products (with confirmation)
  - [ ] All features visible
  - [ ] No restrictions shown

---

## Customization

### Adding New Permissions

1. **Update Type Definition** in `use-admin-role.ts`:

```typescript
interface RolePermissions {
  // ... existing permissions
  canManageSettings: boolean
}
```

2. **Update Permission Matrix**:

```typescript
const ROLE_PERMISSIONS: Record<AdminRole, RolePermissions> = {
  admin: { ..., canManageSettings: true },
  manager: { ..., canManageSettings: false },
  editor: { ..., canManageSettings: false },
  viewer: { ..., canManageSettings: false },
}
```

3. **Use in Components**:

```typescript
const canManageSettings = useCan("canManageSettings")
```

### Changing Role Names/Hierarchy

Update the `ROLE_DEFINITIONS` in `use-admin-role.ts`:

```typescript
const ROLE_DEFINITIONS: Record<AdminRole, RoleDefinition> = {
  viewer: { name: "Viewer", color: "gray" },
  editor: { name: "Content Editor", color: "blue" },
  manager: { name: "Manager", color: "purple" },
  admin: { name: "Administrator", color: "black" },
}
```

### Adding Role Colors

Update `getRoleColor()` function:

```typescript
export function getRoleColor(role: AdminRole) {
  return {
    admin: { bg: "bg-black", text: "text-white", badge: "bg-black text-white" },
    // ... etc
  }[role]
}
```

---

## Troubleshooting

### Issue: Permissions Always False

**Cause:** Session not fetching correctly

**Solution:** Check `/api/admin/check-auth` returns valid role field

```typescript
// Debug in component
const { session, error } = useAdminSession()
console.log("Session:", session, "Error:", error)
```

### Issue: "No Permission" State Shows Immediately

**Cause:** Loading state not showing before permission check

**Solution:** Use loading state from hook:

```typescript
const { session, loading } = useAdminSession()
if (loading) return <Skeleton />
// Now show content based on permissions
```

### Issue: Button Still Clickable When Disabled

**Cause:** CSS not properly disabling pointer events

**Solution:** Ensure `disabled` attribute is set on Button element

```tsx
<Button disabled={!canDelete} onClick={...}>
  Delete
</Button>
```

---

## Best Practices

### ✅ DO

- Always check `loading` state before rendering permission-dependent UI
- Use `useCan()` hook for single permission checks (most common)
- Wrap entire features with `<PermissionGate>` for clarity
- Show helpful error/locked messages to users
- Test with all 4 roles before deployment
- Keep role definitions in centralized file (`use-admin-role.ts`)

### ❌ DON'T

- Hardcode role checks (avoid `session.role === "admin"` scattered in code)
- Show technical permission names in UI (use readable descriptions)
- Hide features without explanation (always show locked state)
- Store permissions in client-side localStorage (fetch from API)
- Mix RBAC with feature flags (use one approach consistently)

---

## File Reference

| File | Purpose |
|------|---------|
| `/hooks/use-admin-role.ts` | Role hooks and permission matrix |
| `/components/admin/role-components.tsx` | UI components for role display/control |
| `/components/admin/product-table-enhanced.tsx` | Integrated with edit/delete permissions |
| `/components/admin/product-form-drawer.tsx` | Integrated with create/edit permissions |
| `/app/admin/products/page-optimized.tsx` | Shows role badge, add button restrictions |

---

## Summary

The RBAC system provides:

✅ **Centralized permission management** via `use-admin-role.ts`  
✅ **Reusable UI components** for role-based display  
✅ **Integrated constraints** in existing product components  
✅ **Clear fallback states** when permissions denied  
✅ **Easy extensibility** for new roles/permissions  

This creates a cohesive experience where users see only features they're authorized for, with clear visual feedback when restricted.
