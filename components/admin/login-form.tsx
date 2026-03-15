"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import '@/app/globals-m3-admin.css'

export default function AdminLoginForm() {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })

      if (res.ok) {
        router.push("/admin/dashboard")
        router.refresh()
      } else {
        setError("Invalid password")
      }
    } catch {
      setError("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div 
      className="m3-card p-6"
      style={{ backgroundColor: 'var(--m3-surface-container)' }}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="m3-text-field">
          <div className="m3-text-field-container relative">
            <span 
              className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-xl"
              style={{ color: 'var(--m3-on-surface-variant)' }}
            >
              lock
            </span>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="m3-text-field-input pl-12 pr-12"
              placeholder=" "
              required
            />
            <label className="m3-text-field-label" style={{ left: '48px' }}>Password</label>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 m3-icon-button w-8 h-8"
            >
              <span className="material-symbols-outlined text-lg">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>
        
        {error && (
          <div 
            className="flex items-center gap-2 p-3 rounded-lg"
            style={{ backgroundColor: 'var(--m3-error-container)', color: 'var(--m3-on-error-container)' }}
          >
            <span className="material-symbols-outlined">error</span>
            <span className="text-sm">{error}</span>
          </div>
        )}
        
        <button 
          type="submit" 
          className="m3-button-filled w-full justify-center"
          disabled={loading}
          style={{ opacity: loading ? 0.7 : 1 }}
        >
          {loading ? (
            <>
              <span className="material-symbols-outlined animate-spin">progress_activity</span>
              Signing in...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined">login</span>
              Sign In
            </>
          )}
        </button>
      </form>
    </div>
  )
}
