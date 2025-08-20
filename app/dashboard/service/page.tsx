"use client"

import { AuthGuard } from "@/components/auth-guard"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  TrendingUp,
  TrendingDown,
  Wrench,
  Car,
  Users,
  Calendar,
  CheckCircle,
  DollarSign,
  Star,
  Clock,
} from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { extendedMockMetrics, serviceAdvisors, recentServiceJobs } from "@/lib/mock-data"

export default function ServiceDashboard() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "default"
      case "in-progress":
        return "secondary"
      case "pending":
        return "outline"
      default:
        return "outline"
    }
  }

  return (
    <AuthGuard allowedRoles={["admin", "service"]}>
      <DashboardLayout title="Service Dashboard">
        <div className="space-y-6">
          {/* Header with filters */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Service Operations</h2>
              <p className="text-muted-foreground">Monitor workshop, bodyshop, and accessories performance</p>
            </div>
            <div className="flex gap-2">
              <Select defaultValue="today">
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <Calendar className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>

          {/* Enhanced Service KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-card to-card/50 border-border shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">
                  ₹{(extendedMockMetrics.service.totalRevenue / 100000).toFixed(1)}L
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Badge
                    variant={extendedMockMetrics.service.revenueChange > 0 ? "default" : "destructive"}
                    className="text-xs"
                  >
                    {extendedMockMetrics.service.revenueChange > 0 ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {Math.abs(extendedMockMetrics.service.revenueChange)}%
                  </Badge>
                  <span className="text-xs text-muted-foreground">vs last month</span>
                </div>
                <Progress value={94.4} className="mt-2 h-2" />
                <p className="text-xs text-muted-foreground mt-1">94.4% of target</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-card to-card/50 border-border shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">Jobs Completed</CardTitle>
                <CheckCircle className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">
                  {extendedMockMetrics.service.jobsCompleted}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Badge
                    variant={extendedMockMetrics.service.jobsChange > 0 ? "default" : "destructive"}
                    className="text-xs"
                  >
                    {extendedMockMetrics.service.jobsChange > 0 ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {Math.abs(extendedMockMetrics.service.jobsChange)}%
                  </Badge>
                  <span className="text-xs text-muted-foreground">vs last month</span>
                </div>
                <Progress value={85.6} className="mt-2 h-2" />
                <p className="text-xs text-muted-foreground mt-1">85.6% of target</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-card to-card/50 border-border shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">Avg Job Value</CardTitle>
                <Car className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">
                  ₹{extendedMockMetrics.service.avgJobValue.toLocaleString()}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Badge
                    variant={extendedMockMetrics.service.avgJobValueChange > 0 ? "default" : "destructive"}
                    className="text-xs"
                  >
                    {extendedMockMetrics.service.avgJobValueChange > 0 ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {Math.abs(extendedMockMetrics.service.avgJobValueChange)}%
                  </Badge>
                  <span className="text-xs text-muted-foreground">vs last month</span>
                </div>
                <Progress value={90.2} className="mt-2 h-2" />
                <p className="text-xs text-muted-foreground mt-1">90.2% of target</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-card to-card/50 border-border shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">Customer Rating</CardTitle>
                <Star className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">
                  {extendedMockMetrics.service.customerSatisfaction}/5
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Badge
                    variant={extendedMockMetrics.service.satisfactionChange > 0 ? "default" : "destructive"}
                    className="text-xs"
                  >
                    {extendedMockMetrics.service.satisfactionChange > 0 ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {Math.abs(extendedMockMetrics.service.satisfactionChange)}%
                  </Badge>
                  <span className="text-xs text-muted-foreground">vs last month</span>
                </div>
                <Progress value={88.9} className="mt-2 h-2" />
                <p className="text-xs text-muted-foreground mt-1">88.9% of target</p>
              </CardContent>
            </Card>
          </div>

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
                      ₹{(extendedMockMetrics.department.workshop.revenue / 100000).toFixed(1)}L
                    </span>
                  </div>
                  <Progress value={extendedMockMetrics.department.workshop.revenuePercentage} className="mt-2" />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Jobs Completed</span>
                  <span className="font-medium text-card-foreground">
                    {extendedMockMetrics.department.workshop.jobs}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Avg Time</span>
                  <span className="font-medium text-card-foreground">
                    {extendedMockMetrics.department.workshop.avgTime}h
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
                      ₹{(extendedMockMetrics.department.bodyshop.revenue / 100000).toFixed(1)}L
                    </span>
                  </div>
                  <Progress value={extendedMockMetrics.department.bodyshop.revenuePercentage} className="mt-2" />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Jobs Completed</span>
                  <span className="font-medium text-card-foreground">
                    {extendedMockMetrics.department.bodyshop.jobs}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Avg Time</span>
                  <span className="font-medium text-card-foreground">
                    {extendedMockMetrics.department.bodyshop.avgTime}h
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
                      ₹{(extendedMockMetrics.department.accessories.revenue / 100000).toFixed(1)}L
                    </span>
                  </div>
                  <Progress value={extendedMockMetrics.department.accessories.revenuePercentage} className="mt-2" />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Jobs Completed</span>
                  <span className="font-medium text-card-foreground">
                    {extendedMockMetrics.department.accessories.jobs}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Avg Time</span>
                  <span className="font-medium text-card-foreground">
                    {extendedMockMetrics.department.accessories.avgTime}h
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
                  <BarChart data={extendedMockMetrics.dailyJobsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "var(--radius)",
                      }}
                    />
                    <Bar dataKey="completed" stackId="a" fill="hsl(var(--chart-1))" />
                    <Bar dataKey="pending" stackId="a" fill="hsl(var(--chart-2))" />
                    <Bar dataKey="cancelled" stackId="a" fill="hsl(var(--chart-5))" />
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
                      data={extendedMockMetrics.serviceTypeDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      dataKey="value"
                    >
                      {extendedMockMetrics.serviceTypeDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {extendedMockMetrics.serviceTypeDistribution.map((item, index) => (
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

          {/* Enhanced Advisor Performance and Recent Jobs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Enhanced Advisor Performance */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Service Advisor Performance</CardTitle>
                <CardDescription>Top performing advisors with detailed metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {serviceAdvisors.map((advisor) => (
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
                          <span>{advisor.jobs} jobs</span>
                          <span>₹{(advisor.revenue / 1000).toFixed(0)}K revenue</span>
                          <span>{advisor.efficiency}% efficiency</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Recent Jobs */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Recent Service Jobs</CardTitle>
                <CardDescription>Latest jobs with detailed status and information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentServiceJobs.slice(0, 4).map((job) => (
                    <div key={job.id} className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium text-card-foreground">{job.id}</h4>
                          <p className="text-sm text-muted-foreground">{job.customer}</p>
                        </div>
                        <Badge variant={getStatusColor(job.status)} className="capitalize">
                          {job.status.replace("-", " ")}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p className="flex items-center gap-2">
                          <Car className="h-3 w-3" />
                          {job.vehicle} ({job.regNo})
                        </p>
                        <p className="flex items-center gap-2">
                          <Wrench className="h-3 w-3" />
                          {job.service}
                        </p>
                        <p className="flex items-center gap-2">
                          <Clock className="h-3 w-3" />
                          {job.status === "completed"
                            ? `${job.startTime} - ${job.completedTime}`
                            : job.status === "in-progress"
                              ? `Started: ${job.startTime}`
                              : `Scheduled: ${job.scheduledTime}`}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-sm font-medium text-card-foreground">₹{job.amount.toLocaleString()}</span>
                        <span className="text-xs text-muted-foreground">{job.advisor}</span>
                      </div>
                      {job.status === "in-progress" && job.progress && (
                        <div className="mt-2">
                          <Progress value={job.progress} className="h-2" />
                          <p className="text-xs text-muted-foreground mt-1">{job.progress}% complete</p>
                        </div>
                      )}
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
