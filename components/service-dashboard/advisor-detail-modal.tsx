import React from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { formatCurrency } from "./utils"
import { User, Clock, Wrench, TrendingUp, TrendingDown } from "lucide-react"

interface AdvisorDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  advisor: any
  department: 'mechanical' | 'bodyshop'
}

export function AdvisorDetailModal({ open, onOpenChange, advisor, department }: AdvisorDetailModalProps) {
  if (!advisor) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            {advisor.advisorName} - Detailed Performance
          </DialogTitle>
          <DialogDescription>
            Comprehensive performance analysis for {department} department
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Performance Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Performance Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{advisor.roCount || 0}</div>
                  <div className="text-sm text-muted-foreground">ROs Handled</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(advisor.labourAmount || 0, true)}
                  </div>
                  <div className="text-sm text-muted-foreground">Labour Amount</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{advisor.efficiency}%</div>
                  <div className="text-sm text-muted-foreground">Efficiency</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {department === 'bodyshop' ? `${advisor.avgTAT}d` : `${advisor.askingRate || 0}%`}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {department === 'bodyshop' ? 'Avg TAT' : 'Asking Rate'}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Daily Trend */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Performance Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <p className="font-medium">Daily Trend</p>
                  <p className="text-sm text-muted-foreground">Compared to yesterday</p>
                </div>
                <div className="flex items-center gap-2">
                  {advisor.dailyTrend === 'up' ? (
                    <>
                      <TrendingUp className="h-4 w-4 text-green-600" />
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        Improving
                      </Badge>
                    </>
                  ) : advisor.dailyTrend === 'down' ? (
                    <>
                      <TrendingDown className="h-4 w-4 text-red-600" />
                      <Badge variant="destructive">
                        Declining
                      </Badge>
                    </>
                  ) : (
                    <>
                      <div className="h-4 w-4 bg-gray-400 rounded-full" />
                      <Badge variant="outline">
                        Stable
                      </Badge>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Department Specific Details */}
          {department === 'mechanical' ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Wrench className="h-4 w-4" />
                  Mechanical Service Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Parts Amount</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency(advisor.partsAmount || 0, true)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Avg Labour per RO</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency((advisor.labourAmount || 0) / (advisor.roCount || 1), true)}
                    </p>
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium mb-2">Service Types Distribution</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Paid Service</span>
                      <span className="font-medium">~{Math.floor((advisor.roCount || 0) * 0.7)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Free Service</span>
                      <span className="font-medium">~{Math.floor((advisor.roCount || 0) * 0.3)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Bodyshop Performance Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Jobs Completed</p>
                    <p className="text-lg font-semibold">{advisor.roCount || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Average TAT</p>
                    <p className="text-lg font-semibold">{advisor.avgTAT || 0} days</p>
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium mb-2">Job Type Distribution</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Major Repairs</span>
                      <span className="font-medium">~{Math.floor((advisor.roCount || 0) * 0.2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Medium Repairs</span>
                      <span className="font-medium">~{Math.floor((advisor.roCount || 0) * 0.5)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Minor Repairs</span>
                      <span className="font-medium">~{Math.floor((advisor.roCount || 0) * 0.3)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Performance Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {advisor.efficiency >= 90 ? (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800 font-medium">🎉 Excellent Performance</p>
                    <p className="text-xs text-green-700">Maintaining high efficiency standards</p>
                  </div>
                ) : advisor.efficiency >= 70 ? (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800 font-medium">✅ Good Performance</p>
                    <p className="text-xs text-blue-700">Room for improvement to reach excellence</p>
                  </div>
                ) : (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800 font-medium">⚠️ Needs Attention</p>
                    <p className="text-xs text-yellow-700">Consider additional training or support</p>
                  </div>
                )}
                
                {advisor.dailyTrend === 'up' && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <p className="text-sm text-emerald-800 font-medium">📈 Improving Trend</p>
                    <p className="text-xs text-emerald-700">Performance is on an upward trajectory</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}