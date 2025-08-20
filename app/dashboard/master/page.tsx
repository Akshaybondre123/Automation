"use client"

import React from "react"
import { AuthGuard } from "@/components/auth-guard"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  MetricsGrid, 
  RevenueMetricCard, 
  PerformanceMetricCard,
  MetricFormatter 
} from "@/components/ui/metric-cards"
import { AlertList, AlertSummary } from "@/components/ui/alert-system"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Car,
  DollarSign,
  TrendingUp,
  Users,
  Wrench,
  Shield,
  BarChart3,
  Bell
} from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from "recharts"
import { useMetrics, useAlerts } from "@/hooks/use-data"
import { useAuth } from "@/hooks/use-auth"

export default function MasterDashboard() {
  const { user } = useAuth()
  const { 
    metrics, 
    revenueData, 
    targetProgress, 
    loading: metricsLoading, 
    error: metricsError
  } = useMetrics()
  
  const { 
    alerts, 
    markAsRead,
    dismissAlert,
    unreadCount
  } = useAlerts({ isRead: false })

  // Handle loading and error states
  if (metricsLoading) {
    return (
      <AuthGuard allowedRoles={['admin']}>
        <DashboardLayout title="Master Dashboard">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </DashboardLayout>
      </AuthGuard>
    )
  }

  if (metricsError) {
    return (
      <AuthGuard allowedRoles={['admin']}>
        <DashboardLayout title="Master Dashboard">
          <div className="flex items-center justify-center min-h-[400px] text-center">
            <div>
              <p className="text-destructive mb-4">Error loading dashboard data</p>
              <p className="text-muted-foreground">{metricsError}</p>
            </div>
          </div>
        </DashboardLayout>
      </AuthGuard>
    )
  }

  if (!metrics) {
    return (
      <AuthGuard allowedRoles={['admin']}>
        <DashboardLayout title="Master Dashboard">
          <div className="flex items-center justify-center min-h-[400px]">
            <p className="text-muted-foreground">No data available</p>
          </div>
        </DashboardLayout>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard allowedRoles={['admin']}>
      <DashboardLayout title="Master Dashboard">
        <div className="space-y-8">
          {/* Header Section */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Master Dashboard
              </h1>
              <p className="text-muted-foreground mt-1">
                Welcome back, {user?.name || 'Admin'}. Here&apos;s your dealership overview.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <BarChart3 className="h-4 w-4 mr-2" />
                Export Report
              </Button>
              <Select defaultValue="last30days">
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last7days">Last 7 Days</SelectItem>
                  <SelectItem value="last30days">Last 30 Days</SelectItem>
                  <SelectItem value="last90days">Last 90 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Alerts Section */}
          {unreadCount > 0 && (
            <Card className="border-l-4 border-l-orange-500 bg-orange-50/50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Bell className="h-5 w-5 text-orange-600" />
                    Business Alerts
                  </CardTitle>
                  <AlertSummary alerts={alerts} />
                </div>
              </CardHeader>
              <CardContent>
                <AlertList
                  alerts={alerts.slice(0, 3)}
                  onMarkAsRead={markAsRead}
                  onDismiss={dismissAlert}
                  compact
                />
                {alerts.length > 3 && (
                  <Button variant="ghost" size="sm" className="mt-2">
                    View all {alerts.length} alerts
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Key Metrics Grid */}
          <MetricsGrid columns={3} className="mb-8">
            <RevenueMetricCard
              title="Sales Revenue"
              metric={metrics.sales.totalRevenue}
              icon={<Car className="h-4 w-4 text-blue-600" />}
              description="vs last month"
              compact
            >
              <div className="mt-3 text-sm text-blue-700">
                {MetricFormatter.formatNumber(metrics.sales.unitsTotal.current)} units sold • 
                Top: {metrics.sales.topModel.name}
              </div>
            </RevenueMetricCard>

            <RevenueMetricCard
              title="Service Revenue"
              metric={metrics.service.totalRevenue}
              icon={<Wrench className="h-4 w-4 text-orange-600" />}
              description="vs last month"
              compact
            >
              <div className="mt-3 text-sm text-orange-700">
                {MetricFormatter.formatNumber(metrics.service.jobsCompleted.current)} jobs completed • 
                Avg: {MetricFormatter.formatCurrency(metrics.service.avgJobValue.current)}
              </div>
            </RevenueMetricCard>

            <RevenueMetricCard
              title="Insurance Revenue"
              metric={metrics.insurance.totalRevenue}
              icon={<Shield className="h-4 w-4 text-green-600" />}
              description="vs last month"
              compact
            >
              <div className="mt-3 text-sm text-green-700">
                {MetricFormatter.formatNumber(metrics.insurance.policiesTotal.current)} policies • 
                {MetricFormatter.formatPercentage(metrics.insurance.renewalRate.current)} renewal rate
              </div>
            </RevenueMetricCard>
          </MetricsGrid>

          {/* Performance Metrics */}
          <MetricsGrid columns={4}>
            <PerformanceMetricCard
              title="Units Sold"
              metric={metrics.sales.unitsTotal}
              icon={<Car className="h-4 w-4 text-primary" />}
              description="vs last month"
            />

            <PerformanceMetricCard
              title="Jobs Completed"
              metric={metrics.service.jobsCompleted}
              icon={<Wrench className="h-4 w-4 text-primary" />}
              description="vs last month"
            />

            <PerformanceMetricCard
              title="Customer Rating"
              metric={metrics.service.customerSatisfaction}
              unit="rating"
              icon={<Users className="h-4 w-4 text-primary" />}
              description="vs last month"
            />

            <PerformanceMetricCard
              title="Policies Total"
              metric={metrics.insurance.policiesTotal}
              icon={<Shield className="h-4 w-4 text-primary" />}
              description="vs last month"
            />
          </MetricsGrid>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Trend Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Monthly Revenue Trend
                </CardTitle>
                <CardDescription>Revenue performance across all departments</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={revenueData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="label" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                      tickFormatter={(value) => MetricFormatter.formatCurrency(value, true)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                        color: "hsl(var(--card-foreground))",
                      }}
                      formatter={(value: number) => [MetricFormatter.formatCurrency(value), 'Revenue']}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      fill="url(#revenueGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Target Progress Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Department Target Progress
                </CardTitle>
                <CardDescription>Progress towards monthly targets</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={targetProgress} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      type="number" 
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <YAxis 
                      type="category" 
                      dataKey="label" 
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <Tooltip
                      formatter={(value: number) => [`${value.toFixed(1)}%`, 'Progress']}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar 
                      dataKey="value" 
                      fill="hsl(var(--primary))"
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Additional Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common administrative tasks and reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="outline" className="h-16 flex-col">
                  <DollarSign className="h-6 w-6 mb-2" />
                  Financial Report
                </Button>
                <Button variant="outline" className="h-16 flex-col">
                  <Users className="h-6 w-6 mb-2" />
                  Staff Management
                </Button>
                <Button variant="outline" className="h-16 flex-col">
                  <Car className="h-6 w-6 mb-2" />
                  Inventory Status
                </Button>
                <Button variant="outline" className="h-16 flex-col">
                  <BarChart3 className="h-6 w-6 mb-2" />
                  Analytics
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  )
}
