"use client"

import React, { useState, useMemo } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Car,
  DollarSign,
  TrendingUp,
  Users,
  Wrench,
  BarChart3,
  Bell,
  Target,
  CheckCircle,
  Clock,
  AlertTriangle,
  RefreshCw
} from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from "recharts"
import { useServiceDashboard, useServiceAlerts } from "@/hooks/use-data"
import { useAuth } from "@/hooks/use-auth"
import { formatCurrency, formatNumber } from "@/components/service-dashboard/utils"

// Custom Tooltip Component for Branch Performance Chart
interface CustomBranchTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

const CustomBranchTooltip = ({ active, payload, label }: CustomBranchTooltipProps) => {
  if (active && payload && payload.length > 0) {
    const data = payload[0].payload;
    
    return (
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 min-w-[200px]">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-3 h-3 rounded-full bg-primary"></div>
          <h4 className="font-semibold text-gray-900 dark:text-gray-100">{label} Branch</h4>
        </div>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Revenue:</span>
            <span className="font-medium text-blue-600">{formatCurrency(data.revenue, true)}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Efficiency:</span>
            <span className="font-medium text-green-600">{data.efficiency.toFixed(1)}%</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Total Jobs:</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">{formatNumber(data.jobs)}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Satisfaction:</span>
            <div className="flex items-center gap-1">
              <span className="font-medium text-yellow-600">{data.satisfaction.toFixed(1)}</span>
              <span className="text-xs text-gray-500">/5</span>
            </div>
          </div>
        </div>
        
        <div className="mt-3 pt-2 border-t border-gray-200 dark:border-gray-600">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Performance Status</span>
            <Badge 
              variant={data.efficiency >= 90 ? "default" : data.efficiency >= 80 ? "secondary" : "destructive"}
              className="text-xs"
            >
              {data.efficiency >= 90 ? "Excellent" : data.efficiency >= 80 ? "Good" : "Needs Improvement"}
            </Badge>
          </div>
        </div>
      </div>
    );
  }
  
  return null;
};

export default function AdminDashboard() {
  const { user } = useAuth()
  const [selectedPeriod, setSelectedPeriod] = useState<"daily" | "weekly" | "monthly" | "quarterly" | "all">("daily")
  
  const { 
    dashboardData, 
    loading: dashboardLoading, 
    error: dashboardError,
    refreshData 
  } = useServiceDashboard({ branch: "ALL", period: selectedPeriod as any })
  
  const { 
    alerts, 
    unreadCount 
  } = useServiceAlerts()

  // Aggregate service data across all branches
  const serviceMetrics = useMemo(() => {
    if (!dashboardData?.branches) return null

    const branches = dashboardData.branches
    return {
      totalRevenue: branches.reduce((acc, branch) => acc + branch.branchSummary.totalRevenue, 0),
      totalJobs: branches.reduce((acc, branch) => acc + branch.branchSummary.totalJobs, 0),
      avgCustomerSatisfaction: branches.reduce((acc, branch) => acc + branch.branchSummary.customerSatisfaction, 0) / branches.length,
      avgEfficiency: branches.reduce((acc, branch) => acc + branch.branchSummary.efficiency, 0) / branches.length,
      
      // Department aggregation
      mechanical: {
        totalROs: branches.reduce((acc, branch) => acc + 
          branch.mechanical.totalROsToday.free + 
          branch.mechanical.totalROsToday.paid + 
          branch.mechanical.totalROsToday.runningRepair, 0),
        revenue: branches.reduce((acc, branch) => acc + branch.mechanical.totalROsToday.totalValue, 0),
        advisorCount: branches.reduce((acc, branch) => acc + branch.mechanical.advisorMetrics.length, 0)
      },
      
      bodyshop: {
        pendingCars: branches.reduce((acc, branch) => acc + branch.bodyshop.pendingCars.total, 0),
        avgTAT: branches.reduce((acc, branch) => acc + branch.bodyshop.turnaroundTime.averageOverall, 0) / branches.length,
        advisorCount: branches.reduce((acc, branch) => acc + branch.bodyshop.advisorPerformance.length, 0)
      },
      
      spares: {
        dailySales: branches.reduce((acc, branch) => acc + branch.spares.dailySales.total, 0),
        monthlyAchievement: branches.reduce((acc, branch) => acc + branch.spares.monthlyTarget.achievement, 0) / branches.length,
        askingRate: branches.reduce((acc, branch) => acc + branch.spares.dailyAskingRate, 0) / branches.length
      }
    }
  }, [dashboardData])

  // Branch performance data for comparison
  const branchComparison = useMemo(() => {
    if (!dashboardData?.branches) return []
    
    return dashboardData.branches.map(branch => ({
      name: branch.branchName,
      revenue: branch.branchSummary.totalRevenue,
      jobs: branch.branchSummary.totalJobs,
      efficiency: branch.branchSummary.efficiency,
      satisfaction: branch.branchSummary.customerSatisfaction
    }))
  }, [dashboardData])

  // Revenue trend data (mock for demonstration)
  const revenueTrend = useMemo(() => [
    { period: "Jan", value: 850000 },
    { period: "Feb", value: 920000 },
    { period: "Mar", value: 780000 },
    { period: "Apr", value: 1050000 },
    { period: "May", value: 980000 },
    { period: "Jun", value: 1120000 }
  ], [])

  // Department performance data for pie chart
  const departmentRevenue = useMemo(() => {
    if (!serviceMetrics) return []
    
    return [
      { name: "Mechanical", value: serviceMetrics.mechanical.revenue, color: "#3B82F6" },
      { name: "Bodyshop", value: serviceMetrics.totalRevenue * 0.3, color: "#EF4444" },
      { name: "Spares", value: serviceMetrics.spares.dailySales, color: "#10B981" }
    ]
  }, [serviceMetrics])

  const handleRefresh = async () => {
    await refreshData()
  }

  // Handle loading and error states
  if (dashboardLoading) {
    return (
      <AuthGuard allowedRoles={['admin']}>
        <DashboardLayout title="Admin Dashboard">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </DashboardLayout>
      </AuthGuard>
    )
  }

  if (dashboardError || !dashboardData || !serviceMetrics) {
    return (
      <AuthGuard allowedRoles={['admin']}>
        <DashboardLayout title="Admin Dashboard">
          <div className="flex items-center justify-center min-h-[400px] text-center">
            <div>
              <p className="text-destructive mb-4">Error loading dashboard data</p>
              <p className="text-muted-foreground">{dashboardError}</p>
            </div>
          </div>
        </DashboardLayout>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard allowedRoles={['admin']}>
      <DashboardLayout title="Admin Dashboard">
        <div className="space-y-6">
          {/* Header Section */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                Admin Dashboard
              </h1>
              <p className="text-xs text-muted-foreground mt-1">
                Executive overview of service operations across all branches
              </p>
            </div>
            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <Badge variant="destructive" className="animate-pulse">
                  {unreadCount} alerts
                </Badge>
              )}
              <Select value={selectedPeriod} onValueChange={(value: any) => setSelectedPeriod(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <BarChart3 className="h-4 w-4 mr-2" />
                Export Report
              </Button>
              <Button variant="outline" size="sm" onClick={handleRefresh} disabled={dashboardLoading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${dashboardLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>

          {/* Executive KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">Total Service Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">
                  {formatCurrency(serviceMetrics.totalRevenue, true)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Across all branches
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">Total Jobs</CardTitle>
                <Wrench className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">
                  {formatNumber(serviceMetrics.totalJobs)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Active service jobs
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">Customer Satisfaction</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">
                  {serviceMetrics.avgCustomerSatisfaction.toFixed(1)}/5
                </div>
                <p className="text-xs text-muted-foreground">
                  Average rating
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">Overall Efficiency</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">
                  {serviceMetrics.avgEfficiency.toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Service efficiency
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Department Performance Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-blue-600" />
                  Mechanical Service
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total ROs</span>
                  <span className="font-medium text-card-foreground">{serviceMetrics.mechanical.totalROs}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Revenue</span>
                  <span className="font-medium text-card-foreground">{formatCurrency(serviceMetrics.mechanical.revenue, true)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Advisors</span>
                  <span className="font-medium text-card-foreground">{serviceMetrics.mechanical.advisorCount}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <Car className="h-5 w-5 text-red-600" />
                  Bodyshop
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Pending Cars</span>
                  <span className="font-medium text-card-foreground">{serviceMetrics.bodyshop.pendingCars}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Avg TAT</span>
                  <span className="font-medium text-card-foreground">{serviceMetrics.bodyshop.avgTAT.toFixed(1)}d</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Advisors</span>
                  <span className="font-medium text-card-foreground">{serviceMetrics.bodyshop.advisorCount}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <Target className="h-5 w-5 text-green-600" />
                  Spares
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Daily Sales</span>
                  <span className="font-medium text-card-foreground">{formatCurrency(serviceMetrics.spares.dailySales, true)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Target Achievement</span>
                  <span className="font-medium text-card-foreground">{serviceMetrics.spares.monthlyAchievement.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Asking Rate</span>
                  <span className="font-medium text-card-foreground">{serviceMetrics.spares.askingRate.toFixed(1)}%</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Trend */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Service Revenue Trend
                </CardTitle>
                <CardDescription>Monthly service revenue across all departments</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={revenueTrend}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="period" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                      tickFormatter={(value) => formatCurrency(value, true)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                        color: "hsl(var(--card-foreground))",
                      }}
                      formatter={(value: number) => [formatCurrency(value), 'Revenue']}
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

            {/* Department Revenue Distribution */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Department Revenue Split
                </CardTitle>
                <CardDescription>Revenue contribution by department</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={departmentRevenue}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {departmentRevenue.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-4 mt-4">
                  {departmentRevenue.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm text-muted-foreground">{item.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Branch Performance Comparison */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Branch Performance Comparison</CardTitle>
              <CardDescription>Key metrics across all branches</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={branchComparison} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="name"
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis 
                    yAxisId="revenue"
                    orientation="left"
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(value) => formatCurrency(value, true)}
                  />
                  <YAxis 
                    yAxisId="efficiency"
                    orientation="right"
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip
                    content={<CustomBranchTooltip />}
                    cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                  />
                  <Bar 
                    yAxisId="revenue" 
                    dataKey="revenue" 
                    fill="#3B82F6" 
                    name="Revenue"
                    radius={[2, 2, 0, 0]}
                  />
                  <Bar 
                    yAxisId="efficiency" 
                    dataKey="efficiency" 
                    fill="#10B981" 
                    name="Efficiency"
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Executive Alerts */}
          {alerts.length > 0 && (
            <Card className="bg-card border-border border-l-4 border-l-orange-500">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                  Executive Alerts ({unreadCount} unread)
                </CardTitle>
                <CardDescription>High-priority service alerts requiring attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {alerts.slice(0, 5).map((alert) => (
                    <div key={alert.id} className={`p-3 rounded-lg border-l-4 ${
                      alert.priority === 'high' ? 'border-l-red-500 bg-red-50/50' :
                      alert.priority === 'medium' ? 'border-l-yellow-500 bg-yellow-50/50' :
                      'border-l-blue-500 bg-blue-50/50'
                    }`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-card-foreground">{alert.message}</p>
                          <p className="text-xs text-muted-foreground mt-1">{alert.action}</p>
                          {alert.branch && (
                            <Badge variant="outline" className="mt-2 text-xs">
                              {alert.branch}
                            </Badge>
                          )}
                        </div>
                        <Badge variant={alert.priority === 'high' ? 'destructive' : alert.priority === 'medium' ? 'default' : 'secondary'}>
                          {alert.priority}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Executive Actions</CardTitle>
              <CardDescription>Quick access to administrative functions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="outline" className="h-16 flex-col">
                  <DollarSign className="h-6 w-6 mb-2" />
                  <span className="text-sm">Financial Report</span>
                </Button>
                <Button variant="outline" className="h-16 flex-col">
                  <Users className="h-6 w-6 mb-2" />
                  <span className="text-sm">Performance Review</span>
                </Button>
                <Button variant="outline" className="h-16 flex-col">
                  <Target className="h-6 w-6 mb-2" />
                  <span className="text-sm">Set Targets</span>
                </Button>
                <Button variant="outline" className="h-16 flex-col">
                  <BarChart3 className="h-6 w-6 mb-2" />
                  <span className="text-sm">Analytics</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  )
}
