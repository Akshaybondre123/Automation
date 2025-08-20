import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ShoppingCart, Car, Target, TrendingUp } from "lucide-react"
import { KPICard } from "./kpi-card"
import { formatCurrency } from "./utils"

interface SparesSectionProps {
  displayData: any
}

export function SparesSection({ displayData }: SparesSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <ShoppingCart className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold text-card-foreground">Spares</h2>
      </div>
      
      {/* Spares KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Accessories"
          value={formatCurrency(displayData?.spares?.dailySales?.accessories || 0, true)}
          icon={<ShoppingCart className="h-4 w-4" />}
          description="today"
        />
        <KPICard
          title="Spares"
          value={formatCurrency(displayData?.spares?.dailySales?.spares || 0, true)}
          icon={<Car className="h-4 w-4" />}
          description="today"
        />
        <KPICard
          title="Daily Asking Rate"
          value={`${(displayData?.spares?.dailyAskingRate || 0).toFixed(1)}%`}
          icon={<Target className="h-4 w-4" />}
        />
        <KPICard
          title="Monthly Target"
          value={`${(displayData?.spares?.monthlyTarget?.achievement || 0).toFixed(1)}%`}
          icon={<TrendingUp className="h-4 w-4" />}
          description="achieved"
        />
      </div>

      {/* Spares Progress */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-card-foreground">Monthly Progress</CardTitle>
          <CardDescription>Sales progress toward monthly targets</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Current vs Target</span>
              <span className="text-sm text-muted-foreground">
                {formatCurrency(displayData?.spares?.monthlyTarget?.current || 0, true)} / {formatCurrency(displayData?.spares?.monthlyTarget?.target || 0, true)}
              </span>
            </div>
            <Progress 
              value={displayData?.spares?.monthlyTarget?.achievement || 0} 
              className="h-3"
            />
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium text-card-foreground">{displayData?.spares?.monthlyTarget?.remainingDays || 0}</div>
                <div className="text-muted-foreground">Days remaining</div>
              </div>
              <div>
                <div className="font-medium text-card-foreground">{formatCurrency(displayData?.spares?.monthlyTarget?.dailyRequired || 0, true)}</div>
                <div className="text-muted-foreground">Daily required</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}