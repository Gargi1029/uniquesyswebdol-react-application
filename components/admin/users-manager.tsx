"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Trash2, Plus, Shield, Edit2, Lock } from "lucide-react"

interface AdminUser {
  id: string
  username: string
  email: string
  role: "admin" | "manager"
  createdAt: string
  lastLogin?: string
}

export default function UsersManager() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [showPasswordReset, setShowPasswordReset] = useState(false)
  const [resetUsername, setResetUsername] = useState("")

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "manager" as "admin" | "manager",
  })

  const [passwordResetData, setPasswordResetData] = useState({
    username: "",
    newPassword: "",
    confirmPassword: "",
  })

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/admin/users")
      if (res.ok) {
        const data = await res.json()
        setUsers(data)
      }
    } catch (err) {
      setError("Failed to load users")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!formData.username || !formData.email || (!editingUser && !formData.password)) {
      setError("Please fill in all required fields")
      return
    }

    if (!editingUser && formData.password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }

    try {
      setLoading(true)

      if (editingUser) {
        // Update user
        const res = await fetch("/api/admin/users", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: editingUser.username,
            email: formData.email,
            role: formData.role,
          }),
        })

        if (res.ok) {
          setSuccess("User updated successfully!")
          setFormData({ username: "", email: "", password: "", role: "manager" })
          setEditingUser(null)
          setShowForm(false)
          loadUsers()
        } else {
          const data = await res.json()
          setError(data.error || "Failed to update user")
        }
      } else {
        // Create user
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        })

        if (res.ok) {
          setSuccess("User created successfully!")
          setFormData({ username: "", email: "", password: "", role: "manager" })
          setShowForm(false)
          loadUsers()
        } else {
          const data = await res.json()
          setError(data.error || "Failed to create user")
        }
      }
    } catch (err) {
      setError("Failed to save user")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (username: string) => {
    if (!confirm(`Are you sure you want to delete user "${username}"?`)) return

    try {
      const res = await fetch(`/api/admin/users?username=${encodeURIComponent(username)}`, {
        method: "DELETE",
      })

      if (res.ok) {
        setSuccess("User deleted successfully!")
        loadUsers()
      } else {
        const data = await res.json()
        setError(data.error || "Failed to delete user")
      }
    } catch (err) {
      setError("Failed to delete user")
    }
  }

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!passwordResetData.username || !passwordResetData.newPassword) {
      setError("Username and password required")
      return
    }

    if (passwordResetData.newPassword !== passwordResetData.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (passwordResetData.newPassword.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }

    try {
      setLoading(true)
      const res = await fetch("/api/admin/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: passwordResetData.username,
          email: "admin@uniquesys.com", // In production, get from user lookup
          newPassword: passwordResetData.newPassword,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setSuccess(data.message)
        setPasswordResetData({ username: "", newPassword: "", confirmPassword: "" })
        setShowPasswordReset(false)
      } else {
        const data = await res.json()
        setError(data.error || "Failed to reset password")
      }
    } catch (err) {
      setError("Failed to reset password")
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handleEdit = (user: AdminUser) => {
    setEditingUser(user)
    setFormData({
      username: user.username,
      email: user.email,
      password: "",
      role: user.role,
    })
    setShowForm(true)
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingUser(null)
    setFormData({ username: "", email: "", password: "", role: "manager" })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Manage Users</h2>
        <div className="flex gap-2">
          <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setShowPasswordReset(!showPasswordReset)}>
            <Lock className="h-4 w-4 mr-2" />
            Reset Password
          </Button>
          <Button className="bg-primary" onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4 mr-2" />
            {showForm ? "Cancel" : "Add User"}
          </Button>
        </div>
      </div>

      {error && (
        <Alert className="bg-red-500/10 border-red-500/20">
          <AlertDescription className="text-red-500">{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="bg-green-500/10 border-green-500/20">
          <AlertDescription className="text-green-500">{success}</AlertDescription>
        </Alert>
      )}

      {/* Password Reset Form */}
      {showPasswordReset && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Reset User Password
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div>
                <Label htmlFor="reset-username" className="text-foreground">
                  Username *
                </Label>
                <Input
                  id="reset-username"
                  placeholder="Enter username"
                  value={passwordResetData.username}
                  onChange={(e) =>
                    setPasswordResetData({ ...passwordResetData, username: e.target.value })
                  }
                  className="bg-secondary border-border"
                />
              </div>

              <div>
                <Label htmlFor="new-password" className="text-foreground">
                  New Password *
                </Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="Enter new password (min 8 characters)"
                  value={passwordResetData.newPassword}
                  onChange={(e) =>
                    setPasswordResetData({ ...passwordResetData, newPassword: e.target.value })
                  }
                  className="bg-secondary border-border"
                />
              </div>

              <div>
                <Label htmlFor="confirm-password" className="text-foreground">
                  Confirm Password *
                </Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="Confirm new password"
                  value={passwordResetData.confirmPassword}
                  onChange={(e) =>
                    setPasswordResetData({ ...passwordResetData, confirmPassword: e.target.value })
                  }
                  className="bg-secondary border-border"
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={loading} className="flex-1 bg-blue-600">
                  Reset Password
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowPasswordReset(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Add/Edit User Form */}
      {showForm && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>{editingUser ? "Edit User" : "Create New User"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="username" className="text-foreground">
                  Username *
                </Label>
                <Input
                  id="username"
                  placeholder="Enter username"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  disabled={!!editingUser}
                  className="bg-secondary border-border"
                />
              </div>

              <div>
                <Label htmlFor="email" className="text-foreground">
                  Email *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="bg-secondary border-border"
                />
              </div>

              {!editingUser && (
                <div>
                  <Label htmlFor="password" className="text-foreground">
                    Password * (min 8 characters)
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="bg-secondary border-border"
                  />
                </div>
              )}

              <div>
                <Label htmlFor="role" className="text-foreground">
                  Role *
                </Label>
                <select
                  id="role"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as "admin" | "manager" })}
                  className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-foreground"
                >
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={loading} className="flex-1 bg-primary">
                  {editingUser ? "Update User" : "Create User"}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel} className="flex-1">
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Users List */}
      {loading && !showForm ? (
        <div className="text-center py-8 text-muted-foreground">Loading users...</div>
      ) : users.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="py-8 text-center text-muted-foreground">
            No users yet. Create your first user!
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {users.map((user) => (
            <Card key={user.id} className="bg-card border-border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Shield className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">{user.username}</h4>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <div className="text-xs text-muted-foreground">Role</div>
                      <div className="text-sm font-medium text-foreground capitalize">{user.role}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Created</div>
                      <div className="text-sm text-foreground">{formatDate(user.createdAt)}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handleEdit(user)}
                        className="text-blue-500 hover:text-blue-600 hover:bg-blue-500/10"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      {user.username !== "admin" && (
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => handleDelete(user.username)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
