import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "./utils"
import { AdvisorDetailModal } from "./advisor-detail-modal"

interface AdvisorTableProps {
  advisors: any[]
  title: string
  department?: 'mechanical' | 'bodyshop'
}

export function AdvisorTable({ advisors, title, department = 'mechanical' }: AdvisorTableProps) {
  const [selectedAdvisor, setSelectedAdvisor] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleAdvisorClick = (advisor: any) => {
    setSelectedAdvisor(advisor)
    setIsModalOpen(true)
  }

  return (
    <>
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-card-foreground">{title}</CardTitle>
          <CardDescription>Individual advisor performance metrics - Click for details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {advisors.map((advisor) => (
              <div key={advisor.advisorId} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors">
                <div className="flex-1">
                  <Button
                    variant="ghost"
                    className="h-auto p-0 text-left justify-start font-medium text-card-foreground hover:text-primary"
                    onClick={() => handleAdvisorClick(advisor)}
                  >
                    {advisor.advisorName}
                  </Button>
                  <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                    <span>{advisor.roCount || advisor.roCount === 0 ? `${advisor.roCount} ROs` : ''}</span>
                    <span>{formatCurrency(advisor.labourAmount || 0, true)} labour</span>
                    <span>{advisor.efficiency}% efficiency</span>
                    {advisor.avgTAT && <span>{advisor.avgTAT}d TAT</span>}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-card-foreground">
                    {formatCurrency((advisor.labourAmount || 0) + (advisor.partsAmount || 0), true)}
                  </div>
                  {advisor.dailyTrend && (
                    <div className={`text-xs ${advisor.dailyTrend === 'up' ? 'text-green-600' : advisor.dailyTrend === 'down' ? 'text-red-600' : 'text-muted-foreground'}`}>
                      {advisor.dailyTrend === 'up' ? '↗' : advisor.dailyTrend === 'down' ? '↘' : '→'} trend
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <AdvisorDetailModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        advisor={selectedAdvisor}
        department={department}
      />
    </>
  )
}