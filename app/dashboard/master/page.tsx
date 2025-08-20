"use client"

import { useState } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import {
  TrendingUp,
  TrendingDown,
  Car,
  Wrench,
  Shield,
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle,
} from "lucide-react"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { extendedMockMetrics, monthlyRevenueData, departmentTargets } from "@/lib/mock-data"

// Enhanced revenue data structure similar to hyundai-revenue-chart
const revenueData = {
  total: [
    { month: "Jan", revenue: 138600000, target: 154000000 },
    { month: "Feb", revenue: 161700000, target: 154000000 },
    { month: "Mar", revenue: 150150000, target: 154000000 },
    { month: "Apr", revenue: 177100000, target: 169400000 },
    { month: "May", revenue: 188650000, target: 169400000 },
    { month: "Jun", revenue: 169400000, target: 169400000 },
    { month: "Jul", revenue: 200200000, target: 184800000 },
    { month: "Aug", revenue: 211750000, target: 184800000 },
    { month: "Sep", revenue: 184800000, target: 184800000 },
    { month: "Oct", revenue: 215600000, target: 200200000 },
    { month: "Nov", revenue: 227150000, target: 200200000 },
    { month: "Dec", revenue: 238700000, target: 200200000 },
  ],
  sales: [
    { month: "Jan", revenue: 92400000, target: 100100000 },
    { month: "Feb", revenue: 107800000, target: 100100000 },
    { month: "Mar", revenue: 100100000, target: 100100000 },
    { month: "Apr", revenue: 119350000, target: 111650000 },
    { month: "May", revenue: 127050000, target: 111650000 },
    { month: "Jun", revenue: 113960000, target: 111650000 },
    { month: "Jul", revenue: 134750000, target: 123200000 },
    { month: "Aug", revenue: 142450000, target: 123200000 },
    { month: "Sep", revenue: 124740000, target: 123200000 },
    { month: "Oct", revenue: 146300000, target: 134750000 },
    { month: "Nov", revenue: 154000000, target: 134750000 },
    { month: "Dec", revenue: 161700000, target: 134750000 },
  ],
  service: [
    { month: "Jan", revenue: 30800000, target: 34650000 },
    { month: "Feb", revenue: 34650000, target: 34650000 },
    { month: "Mar", revenue: 32340000, target: 34650000 },
    { month: "Apr", revenue: 36960000, target: 38500000 },
    { month: "May", revenue: 40040000, target: 38500000 },
    { month: "Jun", revenue: 37730000, target: 38500000 },
    { month: "Jul", revenue: 42350000, target: 42350000 },
    { month: "Aug", revenue: 44660000, target: 42350000 },
    { month: "Sep", revenue: 40040000, target: 42350000 },
    { month: "Oct", revenue: 46200000, target: 46200000 },
    { month: "Nov", revenue: 48510000, target: 46200000 },
    { month: "Dec", revenue: 52360000, target: 46200000 },
  ],
  insurance: [
    { month: "Jan", revenue: 15400000, target: 19250000 },
    { month: "Feb", revenue: 19250000, target: 19250000 },
    { month: "Mar", revenue: 17710000, target: 19250000 },
    { month: "Apr", revenue: 20790000, target: 19250000 },
    { month: "May", revenue: 21560000, target: 19250000 },
    { month: "Jun", revenue: 17710000, target: 19250000 },
    { month: "Jul", revenue: 23100000, target: 19250000 },
    { month: "Aug", revenue: 24640000, target: 19250000 },
    { month: "Sep", revenue: 20020000, target: 19250000 },
    { month: "Oct", revenue: 23100000, target: 19250000 },
    { month: "Nov", revenue: 24640000, target: 19250000 },
    { month: "Dec", revenue: 24640000, target: 19250000 },
  ],
}

export default function MasterDashboard() {
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof revenueData>("total")

  return (
    <AuthGuard allowedRoles={["admin"]}>
      <DashboardLayout title="Master Dashboard">
        <div className="space-y-6">
          {/* Header with filters */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Dashboard Overview</h2>
              <p className="text-muted-foreground">Monitor your dealership performance across all departments</p>
            </div>
            <div className="flex gap-2">
              <Select defaultValue="30days">
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">Last 7 days</SelectItem>
                  <SelectItem value="30days">Last 30 days</SelectItem>
                  <SelectItem value="90days">Last 90 days</SelectItem>
                  <SelectItem value="1year">Last year</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <Calendar className="h-4 w-4 mr-2" />
                Custom Range
              </Button>
            </div>
          </div>

          {/* Enhanced KPI Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Sales KPI */}
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200 shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-blue-900">Sales Revenue</CardTitle>
                <Car className="h-5 w-5 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-900">
                  ₹{(extendedMockMetrics.sales.totalRevenue / 10000000).toFixed(1)}Cr
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Badge
                    variant={extendedMockMetrics.sales.revenueChange > 0 ? "default" : "destructive"}
                    className="text-xs"
                  >
                    {extendedMockMetrics.sales.revenueChange > 0 ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {Math.abs(extendedMockMetrics.sales.revenueChange)}%
                  </Badge>
                  <span className="text-xs text-blue-700">vs last month</span>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-blue-700">Target Progress</span>
                    <span className="font-medium text-blue-900">89.3%</span>
                  </div>
                  <Progress value={89.3} className="h-2" />
                </div>
                <div className="mt-2 text-sm text-blue-700">
                  {extendedMockMetrics.sales.unitsTotal} units sold • Top: {extendedMockMetrics.sales.topModel}
                </div>
              </CardContent>
            </Card>

            {/* Service KPI */}
            <Card className="bg-gradient-to-br from-orange-50 to-orange-100/50 border-orange-200 shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-orange-900">Service Revenue</CardTitle>
                <Wrench className="h-5 w-5 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-900">
                  ₹{(extendedMockMetrics.service.totalRevenue / 100000).toFixed(1)}L
                </div>
                <div className="flex items-center gap-2 mt-2">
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
                  <span className="text-xs text-orange-700">vs last month</span>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-orange-700">Target Progress</span>
                    <span className="font-medium text-orange-900">94.4%</span>
                  </div>
                  <Progress value={94.4} className="h-2" />
                </div>
                <div className="mt-2 text-sm text-orange-700">
                  {extendedMockMetrics.service.jobsCompleted} jobs • {extendedMockMetrics.service.customerSatisfaction}
                  /5 rating
                </div>
              </CardContent>
            </Card>

            {/* Insurance KPI */}
            <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200 shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-green-900">Insurance Revenue</CardTitle>
                <Shield className="h-5 w-5 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-900">
                  ₹{(extendedMockMetrics.insurance.totalRevenue / 100000).toFixed(1)}L
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Badge
                    variant={extendedMockMetrics.insurance.revenueChange > 0 ? "default" : "destructive"}
                    className="text-xs"
                  >
                    {extendedMockMetrics.insurance.revenueChange > 0 ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {Math.abs(extendedMockMetrics.insurance.revenueChange)}%
                  </Badge>
                  <span className="text-xs text-green-700">vs last month</span>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-green-700">Target Progress</span>
                    <span className="font-medium text-green-900">91.4%</span>
                  </div>
                  <Progress value={91.4} className="h-2" />
                </div>
                <div className="mt-2 text-sm text-green-700">
                  {extendedMockMetrics.insurance.policiesTotal} policies • {extendedMockMetrics.insurance.renewalRate}%
                  renewal rate
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Enhanced Revenue Trends Chart */}
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-card-foreground">Revenue Trends</CardTitle>
                    <CardDescription>Monthly revenue analysis by department</CardDescription>
                  </div>
                  <Select
                    value={selectedCategory}
                    onValueChange={(value: keyof typeof revenueData) => setSelectedCategory(value)}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="total">Total</SelectItem>
                      <SelectItem value="sales">Sales</SelectItem>
                      <SelectItem value="service">Service</SelectItem>
                      <SelectItem value="insurance">Insurance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={revenueData[selectedCategory]} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                      tickFormatter={(value) => `₹${(value / 10000000).toFixed(1)}Cr`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                        color: "hsl(var(--card-foreground))",
                      }}
                      formatter={(value: number) => [`₹${(value / 10000000).toFixed(2)}Cr`, "Revenue"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      fill="url(#revenueGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Department Performance */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Department Performance</CardTitle>
                <CardDescription>Current vs target performance</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentTargets}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "var(--radius)",
                      }}
                    />
                    <Bar dataKey="current" fill="hsl(var(--primary))" />
                    <Bar dataKey="target" fill="hsl(var(--accent))" opacity={0.6} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Bottom Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Customer Satisfaction */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Customer Satisfaction</CardTitle>
                <CardDescription>Overall satisfaction ratings</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={extendedMockMetrics.customerSatisfaction || []}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {(extendedMockMetrics.customerSatisfaction || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {(extendedMockMetrics.customerSatisfaction || []).map((item, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-card-foreground">{item.name}</span>
                      </div>
                      <span className="text-muted-foreground">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Alerts Section */}
            <Card className="lg:col-span-2 bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                  Business Alerts & Insights
                </CardTitle>
                <CardDescription>Important notifications and actionable recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(extendedMockMetrics.alerts || []).map((alert, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        {alert.type === "warning" && <AlertTriangle className="h-5 w-5 text-orange-500" />}
                        {alert.type === "success" && <CheckCircle className="h-5 w-5 text-green-500" />}
                        {alert.type === "info" && <DollarSign className="h-5 w-5 text-blue-500" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-card-foreground">{alert.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">Recommended action: {alert.action}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge
                            variant={
                              alert.priority === "high"
                                ? "destructive"
                                : alert.priority === "medium"
                                  ? "secondary"
                                  : "outline"
                            }
                            className="text-xs"
                          >
                            {alert.priority} priority
                          </Badge>
                          <Button variant="ghost" size="sm" className="h-6 text-xs">
                            Take Action
                          </Button>
                        </div>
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
