import { type NextRequest, NextResponse } from "next/server"
import { verifyAuth } from "@/lib/auth"

interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

// POST - Change user password
export async function POST(request: NextRequest) {
  // Verify user is authenticated
  if (!verifyAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body: ChangePasswordRequest = await request.json()
    const { currentPassword, newPassword } = body

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { message: "Current password and new password are required" },
        { status: 400 }
      )
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { message: "New password must be at least 8 characters" },
        { status: 400 }
      )
    }

    // In production, you would:
    // 1. Verify current password against stored hash
    // 2. Hash the new password
    // 3. Update in database
    // 4. Invalidate other sessions
    // 5. Send email notification

    // For demo purposes, just validate the current password matches admin
    // In production, use proper password hashing (bcrypt, argon2, etc.)
    const storedPassword = process.env.ADMIN_PASSWORD || "admin123"
    
    if (currentPassword !== storedPassword) {
      return NextResponse.json(
        { message: "Current password is incorrect" },
        { status: 401 }
      )
    }

    // Update would happen here in production
    // await updateUserPassword(userId, hashedNewPassword)

    return NextResponse.json({
      success: true,
      message: "Password changed successfully"
    })
  } catch (error) {
    console.error("Password change error:", error)
    return NextResponse.json(
      { message: "Failed to change password" },
      { status: 500 }
    )
  }
}
