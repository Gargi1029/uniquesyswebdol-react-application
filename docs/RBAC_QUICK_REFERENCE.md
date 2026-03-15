# RBAC Quick Reference

## 4 Roles

| Role | Use Case | Permissions |
|------|----------|-------------|
| **Viewer** | Customer service, read-only access | View only |
| **Editor** | Content creators | Create, Read, Update |
| **Manager** | Department heads | View Analytics, Export Data |
| **Admin** | Full system control | Delete, Manage Users, All |

---

## Common Code Patterns

### Check Single Permission

```typescript
const canDelete = useCan("canDelete")
if (canDelete) { /* show delete button */ }
```

### Get Current Session

```typescript
const { session, loading } = useAdminSession()
console.log(session.role) // "admin" | "manager" | "editor" | "viewer"
```

### Show Element Only to Specific Roles

```tsx
<PermissionGate allowedRoles={["admin"]}>
  <AdminOnlyFeature />
</PermissionGate>
```

### Disable Button Based on Role

```tsx
<Button disabled={!useCan("canCreate")}>
  Create
</Button>
```

### Wrap Restricted Action

```tsx
<RestrictedAction allowedRoles={["admin"]} action="delete">
  <Button onClick={deleteItem}>Delete</Button>
</RestrictedAction>
```

### Display Role Badge

```tsx
<RoleBadge /> // Shows: "Role: Editor"
```

---

## Permission Names

| Permission | For What |
|-----------|----------|
| `canView` | Read/access products |
| `canCreate` | Add new products |
| `canEdit` | Modify existing products |
| `canDelete` | Remove products |
| `canViewAnalytics` | See charts/reports |
| `canManageUsers` | Assign roles |
| `canExportData` | Download product data |

---

## Component Integration

### ActionMenu (Edit/Delete in Table)
- **Edit:** Visible if `canEdit`
- **Delete:** Visible if `canDelete`
- **Locked:** Shows lock icon if no permissions

### ProductFormDrawer (Add/Edit Form)
- **Save Button:** Enabled if `canCreate` (add) or `canEdit` (edit)
- **SEO Tab:** Enabled if `canEdit`
- **Alert:** Shows "Read-Only Mode" if no permission

### Toolbar (Add Product Button)
- **Button:** Enabled if `canCreate`
- **Tooltip:** Shows lock icon + message if disabled

---

## Permission Flow

```
User Action
    ↓
useCan("permission")
    ↓
Fetch session from /api/admin/check-auth
    ↓
Check role against permission matrix
    ↓
Return boolean (true/false)
    ↓
Show/hide/enable feature
```

---

## Testing Roles

### Quick Test Checklist

**Viewer:** Table read-only, no buttons active  
**Editor:** Can create/edit, delete hidden  
**Manager:** Same as Editor + analytics visible  
**Admin:** Everything enabled  

---

## Files

- **Hooks:** `/hooks/use-admin-role.ts`
- **Components:** `/components/admin/role-components.tsx`
- **Docs:** `/docs/RBAC_IMPLEMENTATION.md`

---

## Import Examples

```typescript
// Get hooks
import { useCan, useAdminSession, getRoleDisplayName } from "@/hooks/use-admin-role"

// Get components
import { RoleBadge, PermissionGate, RestrictedAction } from "@/components/admin/role-components"
```

---

## Common Mistakes

❌ **Don't:** `if (session.role === "admin")` - Use `useCan()` instead  
❌ **Don't:** Hide without warning - Show locked state  
❌ **Don't:** Duplicate permission checks - Use centralized hooks  

✅ **Do:** Use `useCan()` for all permission checks  
✅ **Do:** Check `loading` state before rendering  
✅ **Do:** Provide clear feedback when access denied  

---

## Session Object

```typescript
interface UserSession {
  userId: string
  role: "admin" | "manager" | "editor" | "viewer"
  email?: string
  name?: string
  expiresAt: number
}
```

---

## Role Display Names

```typescript
getRoleDisplayName("admin") // "Administrator"
getRoleDisplayName("manager") // "Manager"
getRoleDisplayName("editor") // "Editor"
getRoleDisplayName("viewer") // "Viewer"
```

---

## API Endpoint

**URL:** `/api/admin/check-auth`  
**Method:** GET  
**Returns:** `{ authenticated, userId, role, email, name, expiresAt }`  
**Status:** 200 (authenticated) | 401 (not authenticated)
