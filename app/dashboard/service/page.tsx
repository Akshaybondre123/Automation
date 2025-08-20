"use client"

import React, { useState, useMemo } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  RefreshCw,
  Target,
  Wrench,
  CheckCircle,
  TrendingUp,
  AlertTriangle
} from "lucide-react"
import { useServiceDashboard, useServiceAlerts } from "@/hooks/use-data"
import { useAuth } from "@/hooks/use-auth"
import { BranchName } from "@/lib/types"
import { 
  KPICard, 
  MechanicalSection, 
  BodyshopSection, 
  SparesSection, 
  ExportButton,
  DashboardSkeleton,
  formatCurrency 
} from "@/components/service-dashboard"

export default function ServiceDashboard() {
  const { user } = useAuth()
  const [selectedBranch, setSelectedBranch] = useState<BranchName | "ALL">("ALL")
  
  const { 
    dashboardData, 
    loading: dashboardLoading, 
    error: dashboardError,
    setBranch,
    refreshData 
  } = useServiceDashboard({ branch: selectedBranch })
  
  const { 
    alerts, 
    unreadCount 
  } = useServiceAlerts(selectedBranch !== "ALL" ? selectedBranch : undefined)

  // Get current branch data with proper typing
  const currentBranchData = selectedBranch === "ALL" 
    ? null 
    : dashboardData?.branches?.find(b => b.branchName === selectedBranch)

  // Aggregate data for ALL branches view
  const aggregatedData = useMemo(() => {
    if (selectedBranch !== "ALL" || !dashboardData?.branches) return null;
    
    return {
      mechanical: {
        totalROsToday: dashboardData.branches.reduce((acc, branch) => ({
          free: acc.free + branch.mechanical.totalROsToday.free,
          paid: acc.paid + branch.mechanical.totalROsToday.paid,
          runningRepair: acc.runningRepair + branch.mechanical.totalROsToday.runningRepair,
          labourValue: acc.labourValue + branch.mechanical.totalROsToday.labourValue,
          partsValue: acc.partsValue + branch.mechanical.totalROsToday.partsValue,
          totalValue: acc.totalValue + branch.mechanical.totalROsToday.totalValue,
        }), { free: 0, paid: 0, runningRepair: 0, labourValue: 0, partsValue: 0, totalValue: 0 }),
        advisorMetrics: dashboardData.branches.flatMap(b => b.mechanical.advisorMetrics),
        bookingConversion: {
          totalBookings: dashboardData.branches.reduce((acc, branch) => acc + branch.mechanical.bookingConversion.totalBookings, 0),
          roFromBookings: dashboardData.branches.reduce((acc, branch) => acc + branch.mechanical.bookingConversion.roFromBookings, 0),
          roFromWalkIns: dashboardData.branches.reduce((acc, branch) => acc + branch.mechanical.bookingConversion.roFromWalkIns, 0),
          conversionRate: dashboardData.branches.reduce((acc, branch) => acc + branch.mechanical.bookingConversion.conversionRate, 0) / dashboardData.branches.length,
        }
      },
      bodyshop: {
        turnaroundTime: {
          major: dashboardData.branches.reduce((acc, branch) => acc + branch.bodyshop.turnaroundTime.major, 0) / dashboardData.branches.length,
          medium: dashboardData.branches.reduce((acc, branch) => acc + branch.bodyshop.turnaroundTime.medium, 0) / dashboardData.branches.length,
          minor: dashboardData.branches.reduce((acc, branch) => acc + branch.bodyshop.turnaroundTime.minor, 0) / dashboardData.branches.length,
          averageOverall: dashboardData.branches.reduce((acc, branch) => acc + branch.bodyshop.turnaroundTime.averageOverall, 0) / dashboardData.branches.length,
        },
        pendingCars: {
          major: dashboardData.branches.reduce((acc, branch) => acc + branch.bodyshop.pendingCars.major, 0),
          medium: dashboardData.branches.reduce((acc, branch) => acc + branch.bodyshop.pendingCars.medium, 0),
          minor: dashboardData.branches.reduce((acc, branch) => acc + branch.bodyshop.pendingCars.minor, 0),
          total: dashboardData.branches.reduce((acc, branch) => acc + branch.bodyshop.pendingCars.total, 0),
        },
        pendingReasons: {
          parts: dashboardData.branches.reduce((acc, branch) => acc + branch.bodyshop.pendingReasons.parts, 0),
          insurance: dashboardData.branches.reduce((acc, branch) => acc + branch.bodyshop.pendingReasons.insurance, 0),
          customer: dashboardData.branches.reduce((acc, branch) => acc + branch.bodyshop.pendingReasons.customer, 0),
          technical: dashboardData.branches.reduce((acc, branch) => acc + branch.bodyshop.pendingReasons.technical, 0),
        },
        advisorPerformance: dashboardData.branches.flatMap(b => b.bodyshop.advisorPerformance),
      },
      spares: {
        dailySales: {
          accessories: dashboardData.branches.reduce((acc, branch) => acc + branch.spares.dailySales.accessories, 0),
          spares: dashboardData.branches.reduce((acc, branch) => acc + branch.spares.dailySales.spares, 0),
          total: dashboardData.branches.reduce((acc, branch) => acc + branch.spares.dailySales.total, 0),
          margin: dashboardData.branches.reduce((acc, branch) => acc + branch.spares.dailySales.margin, 0) / dashboardData.branches.length,
        },
        monthlyTarget: {
          current: dashboardData.branches.reduce((acc, branch) => acc + branch.spares.monthlyTarget.current, 0),
          target: dashboardData.branches.reduce((acc, branch) => acc + branch.spares.monthlyTarget.target, 0),
          achievement: dashboardData.branches.reduce((acc, branch) => acc + branch.spares.monthlyTarget.achievement, 0) / dashboardData.branches.length,
          remainingDays: Math.max(...dashboardData.branches.map(b => b.spares.monthlyTarget.remainingDays)),
          dailyRequired: dashboardData.branches.reduce((acc, branch) => acc + branch.spares.monthlyTarget.dailyRequired, 0),
        },
        dailyAskingRate: dashboardData.branches.reduce((acc, branch) => acc + branch.spares.dailyAskingRate, 0) / dashboardData.branches.length,
      }
    }
  }, [selectedBranch, dashboardData])

  // Properly typed display data
  const displayData = selectedBranch === "ALL" ? aggregatedData : currentBranchData

  // Helper function to safely get branch summary values - memoized to prevent re-renders
  const getBranchSummaryValue = useMemo(() => {
    return (key: 'totalRevenue' | 'totalJobs' | 'customerSatisfaction' | 'efficiency') => {
      if (selectedBranch === "ALL") {
        switch (key) {
          case 'totalRevenue': return dashboardData?.consolidated?.totalRevenue || 0
          case 'totalJobs': return dashboardData?.consolidated?.totalJobs || 0
          case 'customerSatisfaction': return dashboardData?.consolidated?.avgCustomerSatisfaction || 0
          case 'efficiency': return dashboardData?.consolidated?.avgEfficiency || 0
        }
      } else {
        switch (key) {
          case 'totalRevenue': return currentBranchData?.branchSummary?.totalRevenue || 0
          case 'totalJobs': return currentBranchData?.branchSummary?.totalJobs || 0
          case 'customerSatisfaction': return currentBranchData?.branchSummary?.customerSatisfaction || 0
          case 'efficiency': return currentBranchData?.branchSummary?.efficiency || 0
        }
      }
    }
  }, [selectedBranch, dashboardData?.consolidated, currentBranchData])

  // Memoize export data to prevent infinite re-renders
  const exportData = useMemo(() => ({
    branch: selectedBranch,
    data: {
      ...displayData,
      totalRevenue: getBranchSummaryValue('totalRevenue'),
      totalJobs: getBranchSummaryValue('totalJobs'),
      customerRating: getBranchSummaryValue('customerSatisfaction'),
      efficiency: getBranchSummaryValue('efficiency'),
    },
    timestamp: new Date().toISOString().split('T')[0]
  }), [selectedBranch, displayData, getBranchSummaryValue])

  // Handle branch change
  const handleBranchChange = async (branch: BranchName | "ALL") => {
    setSelectedBranch(branch)
    await setBranch(branch)
  }

  // Handle refresh
  const handleRefresh = async () => {
    await refreshData()
  }

  // Handle loading states
  if (dashboardLoading) {
    return (
      <AuthGuard allowedRoles={['service', 'admin']}>
        <DashboardLayout title="Service Dashboard">
          <DashboardSkeleton />
        </DashboardLayout>
      </AuthGuard>
    )
  }

  if (dashboardError || !dashboardData) {
    return (
      <AuthGuard allowedRoles={['service', 'admin']}>
        <DashboardLayout title="Service Dashboard">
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
    <AuthGuard allowedRoles={['service', 'admin']}>
      <DashboardLayout title="Service Dashboard">
        <div className="space-y-6">
          {/* Header Section */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                Service Dashboard
              </h1>
              <p className="text-xs text-muted-foreground mt-1">
                Monitor service operations across all departments and branches
              </p>
            </div>
            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <Badge variant="destructive" className="animate-pulse">
                  {unreadCount} alerts
                </Badge>
              )}
              <ExportButton data={exportData} />
              <Button variant="outline" size="sm" onClick={handleRefresh} disabled={dashboardLoading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${dashboardLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>

          {/* Branch Selection Tabs */}
          <Tabs value={selectedBranch} onValueChange={(value) => handleBranchChange(value as BranchName | "ALL")}>
            <TabsList className="grid w-full grid-cols-4 lg:w-96">
              <TabsTrigger value="ALL">All Branches</TabsTrigger>
              <TabsTrigger value="Palanpur">Palanpur</TabsTrigger>
              <TabsTrigger value="Deesa">Deesa</TabsTrigger>
              <TabsTrigger value="Patan">Patan</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedBranch} className="space-y-6">
              {/* Department Summary KPIs */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KPICard
                  title="Total Revenue"
                  value={formatCurrency(getBranchSummaryValue('totalRevenue'), true)}
                  icon={<Target className="h-4 w-4" />}
                  description="today"
                />
                <KPICard
                  title="Total Jobs"
                  value={getBranchSummaryValue('totalJobs')}
                  icon={<Wrench className="h-4 w-4" />}
                  description="active"
                />
                <KPICard
                  title="Customer Rating"
                  value={`${getBranchSummaryValue('customerSatisfaction').toFixed(1)}/5`}
                  icon={<CheckCircle className="h-4 w-4" />}
                  description="average"
                />
                <KPICard
                  title="Efficiency"
                  value={`${getBranchSummaryValue('efficiency').toFixed(1)}%`}
                  icon={<TrendingUp className="h-4 w-4" />}
                  description="overall"
                />
              </div>

              {/* Department Specific Sections */}
              <div className="space-y-8">
                {/* Mechanical Service Department */}
                <MechanicalSection displayData={displayData} />

                {/* Bodyshop Department */}
                <BodyshopSection displayData={displayData} />

                {/* Spares Department */}
                <SparesSection displayData={displayData} />
              </div>

              {/* Branch Comparison for ALL view */}
              {selectedBranch === "ALL" && dashboardData.branches && (
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-card-foreground">Branch Performance Comparison</CardTitle>
                    <CardDescription>Revenue and efficiency comparison across branches</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {dashboardData.branches.map((branch) => (
                        <div key={branch.branchName} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                          <div>
                            <h3 className="font-medium text-card-foreground">{branch.branchName}</h3>
                            <div className="text-sm text-muted-foreground">
                              {branch.branchSummary.totalJobs} jobs • {branch.branchSummary.customerSatisfaction.toFixed(1)}/5 rating
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium text-card-foreground">
                              {formatCurrency(branch.branchSummary.totalRevenue, true)}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {branch.branchSummary.efficiency.toFixed(1)}% efficiency
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Alerts Section */}
              {alerts.length > 0 && (
                <Card className="bg-card border-border border-l-4 border-l-orange-500">
                  <CardHeader>
                    <CardTitle className="text-card-foreground flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-orange-600" />
                      Service Alerts ({unreadCount} unread)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {alerts.slice(0, 3).map((alert) => (
                        <div key={alert.id} className={`p-3 rounded-lg border-l-4 ${
                          alert.priority === 'high' ? 'border-l-red-500 bg-red-50/50' :
                          alert.priority === 'medium' ? 'border-l-yellow-500 bg-yellow-50/50' :
                          'border-l-blue-500 bg-blue-50/50'
                        }`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-card-foreground">{alert.message}</p>
                              <p className="text-xs text-muted-foreground mt-1">{alert.action}</p>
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

            </TabsContent>
          </Tabs>
        </div>
      </DashboardLayout>
    </AuthGuard>
  )
}
