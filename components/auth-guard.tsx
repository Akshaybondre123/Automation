"use client"

import React from "react"
import { UserRole } from "@/lib/types"
import { useAuthGuard } from "@/hooks/use-auth"

interface AuthGuardProps {
  children: React.ReactNode
  allowedRoles?: UserRole[]
}

/**
 * AuthGuard component that protects routes based on authentication and roles
 */
export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const { user, loading, isAuthenticated, hasAccess } = useAuthGuard(allowedRoles)

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  // If not authenticated or no access, the hook will handle redirects
  if (!isAuthenticated || !hasAccess) {
    return null
  }

  return <>{children}</>
}
