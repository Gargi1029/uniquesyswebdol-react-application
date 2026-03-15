import { type NextRequest, NextResponse } from "next/server"

interface PasswordResetRequest {
  username: string
  email: string
  currentPassword?: string
  newPassword: string
}

// In-memory storage for demo (use database in production)
let passwordResetTokens = new Map<string, { username: string; expiresAt: Date }>()

// POST - Request password reset or change password
export async function POST(request: NextRequest) {
  try {
    const body: PasswordResetRequest = await request.json()
    const { username, email, currentPassword, newPassword } = body

    if (!username || !newPassword) {
      return NextResponse.json({ error: "Username and new password required" }, { status: 400 })
    }

    if (newPassword.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 })
    }

    // In production, you would:
    // 1. Verify the user exists
    // 2. If currentPassword provided, verify it matches
    // 3. Hash the new password
    // 4. Update in database
    // 5. Optionally send email confirmation

    // Generate reset token for verification
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours

    passwordResetTokens.set(token, {
      username,
      expiresAt,
    })

    // For demo purposes, return success
    return NextResponse.json({
      success: true,
      message: "Password reset link sent to email (demo mode - check console)",
      resetToken: token, // In production, send this via email only
      expiresIn: "24 hours",
    })
  } catch (error) {
    console.error("Error processing password reset:", error)
    return NextResponse.json({ error: "Failed to process password reset" }, { status: 500 })
  }
}

// PUT - Verify and apply password reset
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { token, username, newPassword } = body

    if (!token || !newPassword) {
      return NextResponse.json({ error: "Token and new password required" }, { status: 400 })
    }

    // Verify token
    const resetInfo = passwordResetTokens.get(token)
    if (!resetInfo) {
      return NextResponse.json({ error: "Invalid or expired reset token" }, { status: 400 })
    }

    if (new Date() > resetInfo.expiresAt) {
      passwordResetTokens.delete(token)
      return NextResponse.json({ error: "Reset token has expired" }, { status: 400 })
    }

    if (resetInfo.username !== username) {
      return NextResponse.json({ error: "Token does not match username" }, { status: 400 })
    }

    // In production: Update password in database
    passwordResetTokens.delete(token)

    return NextResponse.json({
      success: true,
      message: "Password has been reset successfully",
    })
  } catch (error) {
    console.error("Error verifying password reset:", error)
    return NextResponse.json({ error: "Failed to verify password reset" }, { status: 500 })
  }
}
