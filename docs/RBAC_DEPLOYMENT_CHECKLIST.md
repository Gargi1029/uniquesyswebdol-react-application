# RBAC Deployment Checklist

## Pre-Deployment

### Code Review
- [ ] All TypeScript errors resolved (`get_errors` shows 0 errors)
- [ ] Imports all present in components
- [ ] No unused variables or imports
- [ ] Code follows ESLint rules

### Testing
- [ ] Test with Viewer role - all features locked
- [ ] Test with Editor role - can create/edit, not delete
- [ ] Test with Manager role - can access analytics
- [ ] Test with Admin role - all features available
- [ ] Test permission errors gracefully handled
- [ ] Test session loading state (spinner shows)
- [ ] Test session expiry handling
- [ ] Test API endpoint `/api/admin/check-auth` responds correctly

### API Verification
- [ ] `/api/admin/check-auth` returns user session
- [ ] Session includes `userId`, `role`, `email`, `name`, `expiresAt`
- [ ] Role field is one of: `admin`, `manager`, `editor`, `viewer`
- [ ] 401 response when user not authenticated
- [ ] Session data matches expected schema

### Browser Compatibility
- [ ] Test in Chrome (latest)
- [ ] Test in Firefox (latest)
- [ ] Test in Safari (latest)
- [ ] Test on mobile devices (iPad, iPhone, Android)
- [ ] Test keyboard navigation (Tab, Enter, Escape)
- [ ] Test with screen reader (NVDA/JAWS)

---

## Deployment Steps

### Step 1: Database/Backend
- [ ] Ensure user table has `role` column
- [ ] Set default role for existing users (e.g., "viewer")
- [ ] Create roles if not existing: admin, manager, editor, viewer
- [ ] Verify `/api/admin/check-auth` endpoint returns role field
- [ ] Update any API endpoints to validate user role

### Step 2: Frontend Deployment
- [ ] Build project: `npm run build` or `pnpm build`
- [ ] No build errors or warnings
- [ ] Production build size reasonable (check bundle size)
- [ ] Deploy to staging environment first
- [ ] Verify assets load correctly

### Step 3: Configuration
- [ ] Update environment variables if needed
- [ ] Verify API endpoints in code match backend
- [ ] Check CORS settings if cross-origin API calls
- [ ] Verify JWT/Cookie settings match backend

### Step 4: User Setup
- [ ] Assign roles to existing admin users
  - [ ] Identify admin users needing role assignment
  - [ ] Assign appropriate roles based on job function:
    - Viewer: Customer support, read-only access
    - Editor: Content team, can create/edit
    - Manager: Department heads, analytics access
    - Admin: System administrators, full access
- [ ] Verify role assignment was successful
- [ ] Document who has what role

### Step 5: Rollout Plan
- [ ] Phase 1: Deploy to staging, test thoroughly
- [ ] Phase 2: Deploy to production with monitoring
- [ ] Phase 3: Monitor error logs for permission issues
- [ ] Phase 4: Communicate rollout to users

---

## Post-Deployment Monitoring

### Week 1
- [ ] Monitor error logs for permission-related errors
- [ ] Check user reports of access issues
- [ ] Verify all 4 roles are working as expected
- [ ] Monitor API response times
- [ ] Check for any performance issues

### Week 2-4
- [ ] Weekly review of permission-based access logs
- [ ] Monitor for any attempts to bypass restrictions
- [ ] Gather user feedback on role system
- [ ] Make adjustments to role definitions if needed
- [ ] Document any issues and resolutions

---

## Rollback Plan

If issues arise, follow these steps to rollback:

### Option 1: Emergency Disable (Quick)
- [ ] Disable RBAC by removing role checks (comment out `useCan()` calls)
- [ ] Revert product components to version without role checks
- [ ] Keep RBAC code but don't use it
- [ ] Redeploy quickly

### Option 2: Full Rollback (Clean)
- [ ] Revert to previous git commit before RBAC changes
- [ ] Rebuild and redeploy without RBAC
- [ ] Restore from backup if needed
- [ ] Investigate issues before re-attempting deployment

### Steps to Execute Rollback
```bash
# 1. Identify last known good commit
git log --oneline | head -20

# 2. Create hotfix branch
git checkout -b hotfix/rollback-rbac

# 3. Revert RBAC changes
git revert <commit-hash>

# 4. Rebuild
npm run build

# 5. Deploy hotfix
npm run deploy

# 6. Investigate root cause in parallel
```

---

## Testing Scenarios

### Scenario 1: New User (Role = Viewer)
```
Expected Behavior:
✓ sees all products in table
✗ can't click edit button (locked)
✗ can't click delete button (locked)
✗ can't click add product button
✗ form shows read-only alert
```

### Scenario 2: Content Editor (Role = Editor)
```
Expected Behavior:
✓ sees all products in table
✓ can click edit button
✗ can't delete products (delete hidden)
✓ can click add product button
✓ form opens normally
✓ all form tabs enabled
✓ can save when done
```

### Scenario 3: Department Manager (Role = Manager)
```
Expected Behavior:
✓ same as Editor (create/edit)
✗ can't delete products
✓ can view analytics
✓ can export data
```

### Scenario 4: System Admin (Role = Admin)
```
Expected Behavior:
✓ can do everything
✓ can delete products
✓ can manage users
✓ no restrictions
```

---

## Performance Checklist

- [ ] Session fetch from `/api/admin/check-auth` < 200ms
- [ ] Permission check with `useCan()` < 1ms
- [ ] Page load time unaffected by RBAC (no slowdown)
- [ ] No memory leaks (check Chrome DevTools)
- [ ] Bundle size increase acceptable (< 50KB)
- [ ] Component re-renders optimized (no unnecessary renders)

---

## Security Checklist

- [ ] Permission validation happens on backend too (not just frontend)
- [ ] Sensitive actions (delete) require confirmation
- [ ] No role information exposed in client-side localStorage
- [ ] API responses validated (no data leaks for unauthorized users)
- [ ] Session token/cookie has expiration
- [ ] CSRF protection enabled if applicable

---

## Documentation Checklist

- [ ] Team trained on new RBAC system
- [ ] Documentation available: `/docs/RBAC_IMPLEMENTATION.md`
- [ ] Quick reference available: `/docs/RBAC_QUICK_REFERENCE.md`
- [ ] Code comments updated where needed
- [ ] Onboarding docs include role assignment
- [ ] Support team knows how to manage roles

---

## Fallback Behavior

### If `/api/admin/check-auth` fails:
```typescript
// Loading spinner shows
// After timeout: "Failed to load user role"
// Users can't access admin features (fail-safe)
```

### If user role is invalid:
```typescript
// Log error: "Unknown role received"
// Treat as "viewer" (most restrictive role)
// Users get read-only access
```

### If session expires:
```typescript
// Redirect to login page
// Force re-authentication
// New role loaded after login
```

---

## Success Criteria

Deployment is successful when:

✅ All permission tests pass with all 4 roles  
✅ No TypeScript errors or runtime errors  
✅ API endpoint returns correct role for each user  
✅ UI reflects correct permissions (buttons enable/disable as expected)  
✅ Performance metrics remain unchanged  
✅ No security vulnerabilities found  
✅ Users can perform their role-appropriate tasks  
✅ Support team receives no complaints about access issues  
✅ Admin can assign and change user roles  
✅ Documentation is complete and accessible  

---

## Sign-Off

- [ ] QA Team: All tests passed
- [ ] DevOps: Deployment infrastructure ready
- [ ] Product Team: Feature approved for release
- [ ] Security Team: Security review complete
- [ ] Support Team: Trained on role system

---

## Contact & Support

**Questions about RBAC?**
- See: `/docs/RBAC_IMPLEMENTATION.md`
- See: `/docs/RBAC_QUICK_REFERENCE.md`
- Check: `/hooks/use-admin-role.ts` for implementation
- Email: [support team]

**Issues after deployment?**
- Check error logs for permission-related errors
- Verify user role in database matches what they should have
- Test with different role using separate test account
- Review `/docs/RBAC_IMPLEMENTATION.md` troubleshooting section

---

## Deployment Timeline

| Phase | Duration | Actions |
|-------|----------|---------|
| **Testing** | 2-3 days | Test scenarios, get QA sign-off |
| **Staging** | 1-2 days | Deploy to staging, verify with real data |
| **Production** | 1 day | Deploy to production, monitor closely |
| **Training** | 1 day | Train support team on role management |
| **Monitoring** | 1 week | Watch for issues, collect feedback |

---

## Post-Launch Review (1 week after)

Conduct review meeting to discuss:

- [ ] Were there any unexpected issues?
- [ ] Did all 4 roles work as designed?
- [ ] Performance impact (if any)?
- [ ] User feedback and adoption?
- [ ] Need for role adjustments?
- [ ] Documentation updates needed?
- [ ] Plan for adding more roles/permissions?

---

**Status:** Ready for Deployment ✅

All components built, tested, and documented. Follow this checklist for safe deployment.
