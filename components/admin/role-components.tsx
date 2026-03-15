"use client"

import { ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Lock } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAdminSession, getRoleColor, getRoleDisplayName, AdminRole } from "@/hooks/use-admin-role"
import { cn } from "@/lib/utils"

/**
 * Role Badge Component
 * Displays user's current role with color coding
 */
export function RoleBadge() {
  const { session, loading } = useAdminSession()

  if (loading || !session) {
    return (
      <div className="h-6 w-20 bg-gray-200 rounded animate-pulse" />
    )
  }

  const colors = getRoleColor(session.role)

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-600">Role:</span>
      <Badge className={cn("text-xs font-semibold", colors.badge)}>
        {getRoleDisplayName(session.role)}
      </Badge>
    </div>
  )
}

/**
 * Permission Gate Component
 * Conditionally render content based on role permissions
 */
interface PermissionGateProps {
  children: ReactNode
  allowedRoles: AdminRole[]
  fallback?: ReactNode
  showAlert?: boolean
}

export function PermissionGate({
  children,
  allowedRoles,
  fallback = null,
  showAlert = true,
}: PermissionGateProps) {
  const { session, loading } = useAdminSession()

  if (loading) {
    return <div className="h-12 bg-gray-200 rounded animate-pulse" />
  }

  if (!session) {
    return fallback
  }

  const hasPermission = allowedRoles.includes(session.role)

  if (!hasPermission) {
    if (showAlert) {
      return (
        <Alert className="bg-yellow-50 border border-yellow-200 text-yellow-700">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>
            You don't have permission to access this. Required role: {allowedRoles.map(r => getRoleDisplayName(r)).join(" or ")}
          </AlertDescription>
        </Alert>
      )
    }
    return fallback
  }

  return children
}

/**
 * Restricted Action Button
 * Button that's disabled/hidden based on role
 */
interface RestrictedActionProps {
  children: ReactNode
  allowedRoles: AdminRole[]
  action?: string
  onClick?: () => void
  disabled?: boolean
  className?: string
}

export function RestrictedAction({
  children,
  allowedRoles,
  action,
  onClick,
  disabled = false,
  className = "",
}: RestrictedActionProps) {
  const { session, loading } = useAdminSession()

  if (loading || !session) {
    return (
      <div title="Loading...">
        {children}
      </div>
    )
  }

  const hasPermission = allowedRoles.includes(session.role)

  if (!hasPermission) {
    return (
      <div
        className={cn("relative group", className)}
        title={`Only ${allowedRoles.map(getRoleDisplayName).join(", ")} can ${action || "perform this action"}`}
      >
        <div className="opacity-50 pointer-events-none">
          {children}
        </div>
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs bg-gray-900 text-white px-2 py-1 rounded whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
          <Lock className="w-3 h-3 inline mr-1" />
          {action ? `Only ${allowedRoles[0]} can ${action}` : "Permission denied"}
        </div>
      </div>
    )
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={className}
    >
      {children}
    </button>
  )
}

/**
 * Role Info Card
 * Display user session information
 */
export function RoleInfoCard() {
  const { session, loading } = useAdminSession()

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded mb-2" />
        <div className="h-4 bg-gray-200 rounded" />
      </div>
    )
  }

  if (!session) {
    return null
  }

  const colors = getRoleColor(session.role as AdminRole)

  return (
    <div className={`${colors.bg} border border-gray-200 rounded-lg p-4`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm font-semibold ${colors.text}`}>
            {session.name || session.userId}
          </p>
          <p className="text-xs text-gray-600 mt-1">
            {getRoleDisplayName(session.role as AdminRole)}
          </p>
        </div>
        <Badge className={colors.badge}>
          {session.role}
        </Badge>
      </div>
    </div>
  )
}

/**
 * Action Denied Dialog
 * Shows when user tries to perform restricted action
 */
interface ActionDeniedProps {
  action: string
  requiredRole: AdminRole
  open?: boolean
  onClose?: () => void
}

export function ActionDenied({
  action,
  requiredRole,
  open = true,
}: ActionDeniedProps) {
  if (!open) return null

  return (
    <Alert className="bg-red-50 border border-red-200 text-red-700">
      <AlertCircle className="w-4 h-4" />
      <AlertDescription>
        <strong>Access Denied:</strong> You don't have permission to {action}. This action requires {getRoleDisplayName(requiredRole)} role or higher.
      </AlertDescription>
    </Alert>
  )
}

/**
 * Feature Locked Badge
 * Small badge showing feature is locked for current role
 */
interface FeatureLockedProps {
  minRole: AdminRole
  size?: "sm" | "md" | "lg"
}

export function FeatureLocked({ minRole, size = "sm" }: FeatureLockedProps) {
  const sizeClass = {
    sm: "text-xs px-2 py-1",
    md: "text-sm px-2.5 py-1.5",
    lg: "text-base px-3 py-2",
  }

  return (
    <div className={`flex items-center gap-1 bg-gray-100 text-gray-600 rounded ${sizeClass[size]} inline-flex`}>
      <Lock className="w-3 h-3" />
      <span>For {getRoleDisplayName(minRole)}+</span>
    </div>
  )
}
