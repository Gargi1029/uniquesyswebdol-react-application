"use client"

import { useCallback, useEffect, useState } from "react"

/**
 * Role Definitions
 */
export type AdminRole = "admin" | "editor" | "viewer" | "manager"

export interface RolePermissions {
  canView: boolean
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
  canViewAnalytics: boolean
  canManageUsers: boolean
  canExportData: boolean
}

/**
 * Role-based Permission Matrix
 */
const ROLE_PERMISSIONS: Record<AdminRole, RolePermissions> = {
  admin: {
    canView: true,
    canCreate: true,
    canEdit: true,
    canDelete: true,
    canViewAnalytics: true,
    canManageUsers: true,
    canExportData: true,
  },
  manager: {
    canView: true,
    canCreate: true,
    canEdit: true,
    canDelete: false,
    canViewAnalytics: true,
    canManageUsers: false,
    canExportData: true,
  },
  editor: {
    canView: true,
    canCreate: true,
    canEdit: true,
    canDelete: false,
    canViewAnalytics: false,
    canManageUsers: false,
    canExportData: false,
  },
  viewer: {
    canView: true,
    canCreate: false,
    canEdit: false,
    canDelete: false,
    canViewAnalytics: true,
    canManageUsers: false,
    canExportData: false,
  },
}

/**
 * User Session Interface
 */
export interface UserSession {
  userId: string
  role: AdminRole
  email?: string
  name?: string
  expiresAt: number
}

/**
 * Hook: Use Admin Session
 * Get current user session and role from cookie
 */
export function useAdminSession() {
  const [session, setSession] = useState<UserSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const getSession = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/admin/check-auth", {
          method: "GET",
          credentials: "include",
        })

        if (response.ok) {
          const data = await response.json()
          setSession(data.session || null)
        } else {
          setSession(null)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch session")
        setSession(null)
      } finally {
        setLoading(false)
      }
    }

    getSession()
  }, [])

  return { session, loading, error }
}

/**
 * Hook: Use Role Permissions
 * Get permissions based on user role
 */
export function useRolePermissions(role?: AdminRole): RolePermissions {
  const { session } = useAdminSession()
  const userRole = role || session?.role || "viewer"
  return ROLE_PERMISSIONS[userRole]
}

/**
 * Hook: Use Can (specific permission check)
 */
export function useCan(permission: keyof RolePermissions): boolean {
  const { session, loading } = useAdminSession()

  if (loading) return false
  if (!session) return false

  const permissions = ROLE_PERMISSIONS[session.role]
  return permissions[permission] || false
}

/**
 * Helper: Check if user can perform action
 */
export function canUserPerform(role: AdminRole | undefined, action: keyof RolePermissions): boolean {
  if (!role) return false
  const permissions = ROLE_PERMISSIONS[role]
  return permissions[action] || false
}

/**
 * Helper: Get role display name
 */
export function getRoleDisplayName(role: AdminRole): string {
  const names: Record<AdminRole, string> = {
    admin: "Administrator",
    manager: "Manager",
    editor: "Editor",
    viewer: "Viewer",
  }
  return names[role]
}

/**
 * Helper: Get role color for badge
 */
export function getRoleColor(role: AdminRole): {
  bg: string
  text: string
  badge: string
} {
  const colors: Record<AdminRole, { bg: string; text: string; badge: string }> = {
    admin: {
      bg: "bg-red-50",
      text: "text-red-700",
      badge: "bg-red-100 text-red-800",
    },
    manager: {
      bg: "bg-blue-50",
      text: "text-blue-700",
      badge: "bg-blue-100 text-blue-800",
    },
    editor: {
      bg: "bg-green-50",
      text: "text-green-700",
      badge: "bg-green-100 text-green-800",
    },
    viewer: {
      bg: "bg-gray-50",
      text: "text-gray-700",
      badge: "bg-gray-100 text-gray-800",
    },
  }
  return colors[role]
}

/**
 * Hook: Use Logout
 */
export function useLogout() {
  const logout = useCallback(async () => {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "include",
      })
      window.location.href = "/admin/login"
    } catch (err) {
      console.error("Logout failed:", err)
    }
  }, [])

  return logout
}
