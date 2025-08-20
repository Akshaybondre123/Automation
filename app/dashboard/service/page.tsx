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
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import {
  Wrench,
  Car,
  Users,
  CheckCircle,
  Clock,
  Star
} from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { useMetrics, useServiceJobs, useServiceAdvisors } from "@/hooks/use-data"
import { useAuth } from "@/hooks/use-auth"

export default function ServiceDashboard() {
  const { user } = useAuth()
  const { 
    metrics, 
    loading: metricsLoading, 
    error: metricsError 
  } = useMetrics()
  
  const { 
    jobs, 
    loading: jobsLoading
  } = useServiceJobs({ status: ['pending', 'in-progress', 'completed'] })
  
  const { 
    advisors, 
    loading: advisorsLoading 
  } = useServiceAdvisors()

  // Mock data for charts (would come from service layer in real implementation)
  const departmentData = {
    workshop: { revenue: 450000, revenuePercentage: 75, jobs: 156, avgTime: 2.5 },
    bodyshop: { revenue: 280000, revenuePercentage: 60, jobs: 45, avgTime: 8.5 },
    accessories: { revenue: 120000, revenuePercentage: 85, jobs: 33, avgTime: 1.2 }
  }

  const dailyJobsData = [
    { day: "Mon", completed: 45, pending: 12, cancelled: 3 },
    { day: "Tue", completed: 52, pending: 8, cancelled: 2 },
    { day: "Wed", completed: 38, pending: 15, cancelled: 4 },
    { day: "Thu", completed: 48, pending: 10, cancelled: 1 },
    { day: "Fri", completed: 55, pending: 6, cancelled: 2 },
    { day: "Sat", completed: 42, pending: 18, cancelled: 5 },
    { day: "Sun", completed: 28, pending: 22, cancelled: 3 }
  ]

  const serviceTypeDistribution = [
    { name: "Regular Service", value: 35, color: "#3b82f6" },
    { name: "Repairs", value: 28, color: "#f59e0b" },
    { name: "Body Work", value: 20, color: "#84cc16" },
    { name: "Accessories", value: 17, color: "#ef4444" }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default'
      case 'in-progress': return 'secondary' 
      case 'pending': return 'outline'
      default: return 'destructive'
    }
  }

  // Handle loading states
  if (metricsLoading || jobsLoading || advisorsLoading) {
    return (
      <AuthGuard allowedRoles={['service', 'admin']}>
        <DashboardLayout title="Service Dashboard">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </DashboardLayout>
      </AuthGuard>
    )
  }

  if (metricsError || !metrics) {
    return (
      <AuthGuard allowedRoles={['service', 'admin']}>
        <DashboardLayout title="Service Dashboard">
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

  return (
    <AuthGuard allowedRoles={['service', 'admin']}>
      <DashboardLayout title="Service Dashboard">
        <div className="space-y-8">
          {/* Header Section */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Service Dashboard
              </h1>
              <p className="text-muted-foreground mt-1">
                Welcome back, {user?.name || 'Service Manager'}. Monitor your service operations.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Clock className="h-4 w-4 mr-2" />
                Schedule Job
              </Button>
            </div>
          </div>

          {/* Key Service Metrics */}
          <MetricsGrid columns={4}>
            <RevenueMetricCard
              title="Service Revenue"
              metric={metrics.service.totalRevenue}
              icon={<Wrench className="h-4 w-4 text-primary" />}
              description="vs last month"
            />

            <PerformanceMetricCard
              title="Jobs Completed"
              metric={metrics.service.jobsCompleted}
              icon={<CheckCircle className="h-4 w-4 text-primary" />}
              description="vs last month"
            />

            <PerformanceMetricCard
              title="Avg Job Value"
              metric={metrics.service.avgJobValue}
              icon={<Car className="h-4 w-4 text-primary" />}
              description="vs last month"
            />

            <PerformanceMetricCard
              title="Customer Rating"
              metric={metrics.service.customerSatisfaction}
              unit="rating"
              icon={<Star className="h-4 w-4 text-primary" />}
              description="vs last month"
            />
          </MetricsGrid>

          {/* Department Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-primary" />
                  Workshop
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Revenue</span>
                    <span className="font-medium text-card-foreground">
                      {MetricFormatter.formatCurrency(departmentData.workshop.revenue, true)}
                    </span>
                  </div>
                  <Progress value={departmentData.workshop.revenuePercentage} className="mt-2" />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Jobs Completed</span>
                  <span className="font-medium text-card-foreground">
                    {departmentData.workshop.jobs}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Avg Time</span>
                  <span className="font-medium text-card-foreground">
                    {departmentData.workshop.avgTime}h
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <Car className="h-5 w-5 text-primary" />
                  Bodyshop
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Revenue</span>
                    <span className="font-medium text-card-foreground">
                      {MetricFormatter.formatCurrency(departmentData.bodyshop.revenue, true)}
                    </span>
                  </div>
                  <Progress value={departmentData.bodyshop.revenuePercentage} className="mt-2" />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Jobs Completed</span>
                  <span className="font-medium text-card-foreground">
                    {departmentData.bodyshop.jobs}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Avg Time</span>
                  <span className="font-medium text-card-foreground">
                    {departmentData.bodyshop.avgTime}h
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Accessories
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Revenue</span>
                    <span className="font-medium text-card-foreground">
                      {MetricFormatter.formatCurrency(departmentData.accessories.revenue, true)}
                    </span>
                  </div>
                  <Progress value={departmentData.accessories.revenuePercentage} className="mt-2" />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Jobs Completed</span>
                  <span className="font-medium text-card-foreground">
                    {departmentData.accessories.jobs}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Avg Time</span>
                  <span className="font-medium text-card-foreground">
                    {departmentData.accessories.avgTime}h
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Jobs Chart */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Daily Job Status</CardTitle>
                <CardDescription>Jobs completed, pending, and cancelled this week</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dailyJobsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="day" 
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis 
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <Tooltip
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="completed" stackId="a" fill="#22c55e" name="Completed" />
                    <Bar dataKey="pending" stackId="a" fill="#f59e0b" name="Pending" />
                    <Bar dataKey="cancelled" stackId="a" fill="#ef4444" name="Cancelled" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Service Type Distribution */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Service Type Distribution</CardTitle>
                <CardDescription>Breakdown of service types this month</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={serviceTypeDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      dataKey="value"
                    >
                      {serviceTypeDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {serviceTypeDistribution.map((item, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-card-foreground">{item.name}</span>
                      <span className="text-muted-foreground ml-auto">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Service Advisors and Recent Jobs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Service Advisor Performance */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Service Advisor Performance</CardTitle>
                <CardDescription>Top performing advisors with detailed metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {advisors.slice(0, 4).map((advisor) => (
                    <div
                      key={advisor.id}
                      className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={advisor.avatar || "/placeholder.svg"} alt={advisor.name} />
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {advisor.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-card-foreground">{advisor.name}</h4>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-medium text-card-foreground">{advisor.rating}</span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">{advisor.specialization}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span>{advisor.stats.jobs} jobs</span>
                          <span>{MetricFormatter.formatCurrency(advisor.stats.revenue, true)} revenue</span>
                          <span>{advisor.efficiency}% efficiency</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Service Jobs */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Recent Service Jobs</CardTitle>
                <CardDescription>Latest jobs with detailed status and information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {jobs.slice(0, 4).map((job) => (
                    <div key={job.id} className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium text-card-foreground">{job.id}</h4>
                          <p className="text-sm text-muted-foreground">{job.customer.name}</p>
                        </div>
                        <Badge variant={getStatusColor(job.status)} className="capitalize">
                          {job.status.replace("-", " ")}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p className="flex items-center gap-2">
                          <Car className="h-3 w-3" />
                          {job.vehicle.model} ({job.vehicle.registrationNumber})
                        </p>
                        <p className="flex items-center gap-2">
                          <Wrench className="h-3 w-3" />
                          {job.service.description}
                        </p>
                        <p className="flex items-center gap-2">
                          <Users className="h-3 w-3" />
                          {job.advisor.name}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <span className="font-medium text-card-foreground">
                          {MetricFormatter.formatCurrency(job.amount)}
                        </span>
                        {job.timeline.startTime && (
                          <span className="text-xs text-muted-foreground">
                            Started: {job.timeline.startTime}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  )
}
