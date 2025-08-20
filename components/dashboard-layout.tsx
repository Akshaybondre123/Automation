"use client"

import type React from "react"

import { useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { getCurrentUser, logout } from "@/lib/auth"
import { Car, LogOut, Menu, X, BarChart3, Wrench } from "lucide-react"
import { cn } from "@/lib/utils"

interface DashboardLayoutProps {
  children: React.ReactNode
  title: string
}

export function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const user = getCurrentUser()
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = () => {
    logout()
  }

  const navigation = [
    ...(user?.role === "admin"
      ? [
          {
            name: "Master Dashboard",
            href: "/dashboard/master",
            icon: BarChart3,
            description: "Overview of all departments",
            roles: ["admin"],
          },
        ]
      : []),
    {
      name: "Service Dashboard",
      href: "/dashboard/service",
      icon: Wrench,
      description: "Workshop, bodyshop & accessories",
      roles: ["admin", "service"],
    },
  ]

  const isActiveRoute = (href: string) => {
    return pathname === href
  }

  const hasAccess = (roles: string[]) => {
    return user?.role === "admin" || roles.includes(user?.role || "")
  }

  const NavigationItem = ({ item, isMobile = false }: { item: any; isMobile?: boolean }) => (
    <Button
      variant={isActiveRoute(item.href) ? "default" : "ghost"}
      className={cn(
        "w-full justify-start transition-all duration-200",
        isActiveRoute(item.href)
          ? "bg-primary text-primary-foreground shadow-sm"
          : "hover:bg-accent hover:text-accent-foreground",
        isMobile && "text-left",
      )}
      onClick={() => {
        if (hasAccess(item.roles)) {
          router.push(item.href)
          if (isMobile) setSidebarOpen(false)
        }
      }}
      disabled={!hasAccess(item.roles)}
    >
      <item.icon
        className={cn("h-4 w-4 mr-3", isActiveRoute(item.href) ? "text-primary-foreground" : "text-muted-foreground")}
      />
      <div className="flex flex-col items-start">
        <span className="font-medium">{item.name}</span>
        {!isMobile && (
          <span
            className={cn("text-xs", isActiveRoute(item.href) ? "text-primary-foreground/80" : "text-muted-foreground")}
          >
            {item.description}
          </span>
        )}
      </div>
    </Button>
  )

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? "block" : "hidden"}`}>
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-72 flex-col bg-card border-r border-border shadow-lg">
          <div className="flex h-16 items-center justify-between px-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="bg-primary p-2 rounded-lg">
                <Car className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <span className="font-bold text-card-foreground">Shubh Hyundai</span>
                <p className="text-xs text-muted-foreground">Dashboard Portal</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex-1 px-4 py-6">
            <div className="mb-6 p-3 bg-muted rounded-lg">
              <p className="text-sm font-medium text-card-foreground">{user?.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role} Access</p>
            </div>

            <nav className="space-y-2">
              {navigation.map((item) => (
                <NavigationItem key={item.name} item={item} isMobile={true} />
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="flex flex-col flex-grow bg-card border-r border-border">
          <div className="flex h-16 items-center px-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="bg-primary p-2 rounded-lg">
                <Car className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <span className="font-bold text-card-foreground">Shubh Hyundai</span>
                <p className="text-xs text-muted-foreground">Dashboard Portal</p>
              </div>
            </div>
          </div>

          <div className="flex-1 px-4 py-6">
            <nav className="space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3">Dashboards</p>
              {navigation.map((item) => (
                <NavigationItem key={item.name} item={item} />
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Top bar */}
        <div className="sticky top-0 z-40 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60 border-b border-border">
          <div className="flex h-16 items-center justify-between px-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
                <Menu className="h-4 w-4" />
              </Button>

              <div className="flex items-center gap-2">
                <h1 className="text-xl font-semibold text-foreground">{title}</h1>
                <div className="hidden sm:flex items-center gap-2 ml-4">
                  <div className="w-1 h-4 bg-border"></div>
                  <span className="text-sm text-muted-foreground capitalize">{user?.role} View</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-foreground">Welcome, {user?.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{user?.role} Dashboard</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2 bg-transparent">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}
