import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Car, Clock, AlertTriangle } from "lucide-react"
import { KPICard } from "./kpi-card"
import { AdvisorTable } from "./advisor-table"

interface BodyshopSectionProps {
  displayData: any
}

export function BodyshopSection({ displayData }: BodyshopSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Car className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold text-card-foreground">Bodyshop</h2>
      </div>
      
      {/* TAT and Pending Cars */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Major TAT"
          value={`${(displayData?.bodyshop?.turnaroundTime?.major || 0).toFixed(1)}d`}
          icon={<Clock className="h-4 w-4" />}
        />
        <KPICard
          title="Medium TAT"
          value={`${(displayData?.bodyshop?.turnaroundTime?.medium || 0).toFixed(1)}d`}
          icon={<Clock className="h-4 w-4" />}
        />
        <KPICard
          title="Minor TAT"
          value={`${(displayData?.bodyshop?.turnaroundTime?.minor || 0).toFixed(1)}d`}
          icon={<Clock className="h-4 w-4" />}
        />
        <KPICard
          title="Pending Cars"
          value={displayData?.bodyshop?.pendingCars?.total || 0}
          icon={<AlertTriangle className="h-4 w-4" />}
        />
      </div>

      {/* Bodyshop Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdvisorTable 
          advisors={displayData?.bodyshop?.advisorPerformance || []} 
          title="Bodyshop Advisors"
          department="bodyshop"
        />
        
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">Pending Analysis</CardTitle>
            <CardDescription>Reasons for pending jobs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { label: "Parts", value: displayData?.bodyshop?.pendingReasons?.parts || 0, color: "bg-blue-500" },
                { label: "Insurance", value: displayData?.bodyshop?.pendingReasons?.insurance || 0, color: "bg-yellow-500" },
                { label: "Customer", value: displayData?.bodyshop?.pendingReasons?.customer || 0, color: "bg-green-500" },
                { label: "Technical", value: displayData?.bodyshop?.pendingReasons?.technical || 0, color: "bg-red-500" }
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${item.color}`} />
                    <span className="text-sm text-card-foreground">{item.label}</span>
                  </div>
                  <span className="text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}