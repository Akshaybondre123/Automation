import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Wrench, CheckCircle, Timer, Users, Car } from "lucide-react"
import { KPICard } from "./kpi-card"
import { AdvisorTable } from "./advisor-table"
import { formatCurrency } from "./utils"

interface MechanicalSectionProps {
  displayData: any
}

export function MechanicalSection({ displayData }: MechanicalSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Wrench className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold text-card-foreground">Mechanical Service</h2>
      </div>
      
      {/* RO Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <KPICard
          title="Free ROs"
          value={displayData?.mechanical?.totalROsToday?.free || 0}
          icon={<CheckCircle className="h-4 w-4" />}
        />
        <KPICard
          title="Paid ROs"
          value={displayData?.mechanical?.totalROsToday?.paid || 0}
          icon={<Wrench className="h-4 w-4" />}
        />
        <KPICard
          title="Running Repair"
          value={displayData?.mechanical?.totalROsToday?.runningRepair || 0}
          icon={<Timer className="h-4 w-4" />}
        />
        <KPICard
          title="Labour Value"
          value={formatCurrency(displayData?.mechanical?.totalROsToday?.labourValue || 0, true)}
          icon={<Users className="h-4 w-4" />}
        />
        <KPICard
          title="Parts Value"
          value={formatCurrency(displayData?.mechanical?.totalROsToday?.partsValue || 0, true)}
          icon={<Car className="h-4 w-4" />}
        />
      </div>

      {/* Advisor Performance & Booking Conversion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdvisorTable 
          advisors={displayData?.mechanical?.advisorMetrics || []} 
          title="Mechanical Advisors"
          department="mechanical"
        />
        
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">Booking Conversion</CardTitle>
            <CardDescription>Today's booking vs walk-in performance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-card-foreground">
                  {displayData?.mechanical?.bookingConversion?.totalBookings || 0}
                </div>
                <div className="text-xs text-muted-foreground">Total Bookings</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {((displayData?.mechanical?.bookingConversion?.conversionRate || 0)).toFixed(1)}%
                </div>
                <div className="text-xs text-muted-foreground">Conversion Rate</div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>From Bookings</span>
                <span className="font-medium">{displayData?.mechanical?.bookingConversion?.roFromBookings || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Walk-ins</span>
                <span className="font-medium">{displayData?.mechanical?.bookingConversion?.roFromWalkIns || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}