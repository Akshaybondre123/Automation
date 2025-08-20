import React from "react"
import { Button } from "@/components/ui/button"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { Download, FileText, FileSpreadsheet, Printer } from "lucide-react"
import { BranchName } from "@/lib/types"

interface ExportData {
  branch: BranchName | "ALL"
  data: any
  timestamp: string
}

interface ExportButtonProps {
  data: ExportData
  className?: string
}

export function ExportButton({ data, className }: ExportButtonProps) {
  const handleExportPDF = () => {
    // Create a formatted document for PDF export
    const content = generateExportContent(data, 'pdf')
    
    // In a real implementation, you'd use a library like jsPDF
    // For now, we'll create a print-friendly window
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Service Dashboard Report - ${data.branch} - ${data.timestamp}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
              .section { margin-bottom: 30px; }
              .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px; }
              .kpi-card { border: 1px solid #ddd; padding: 15px; border-radius: 5px; }
              .department { border-left: 3px solid #3b82f6; padding-left: 15px; margin-bottom: 25px; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f5f5f5; }
              @media print { body { margin: 0; } }
            </style>
          </head>
          <body>
            ${content}
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  const handleExportExcel = () => {
    // Generate CSV format for Excel compatibility
    const csvContent = generateExportContent(data, 'csv')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `service-dashboard-${data.branch}-${data.timestamp}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleExportPDF}>
          <FileText className="h-4 w-4 mr-2" />
          Export as PDF
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleExportExcel}>
          <FileSpreadsheet className="h-4 w-4 mr-2" />
          Export as Excel
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handlePrint}>
          <Printer className="h-4 w-4 mr-2" />
          Print Report
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function generateExportContent(data: ExportData, format: 'pdf' | 'csv'): string {
  const timestamp = new Date().toLocaleString('en-IN')
  
  if (format === 'csv') {
    // Generate CSV format
    let csv = `Service Dashboard Report - ${data.branch}\n`
    csv += `Generated: ${timestamp}\n\n`
    
    csv += `Summary Metrics\n`
    csv += `Metric,Value\n`
    csv += `Branch,${data.branch}\n`
    csv += `Total Revenue,${data.data?.totalRevenue || 'N/A'}\n`
    csv += `Total Jobs,${data.data?.totalJobs || 'N/A'}\n`
    csv += `Customer Rating,${data.data?.customerRating || 'N/A'}\n`
    csv += `Efficiency,${data.data?.efficiency || 'N/A'}\n\n`
    
    // Add department data
    if (data.data?.mechanical) {
      csv += `Mechanical Service\n`
      csv += `Metric,Value\n`
      csv += `Free ROs,${data.data.mechanical.totalROsToday?.free || 0}\n`
      csv += `Paid ROs,${data.data.mechanical.totalROsToday?.paid || 0}\n`
      csv += `Running Repair,${data.data.mechanical.totalROsToday?.runningRepair || 0}\n\n`
    }
    
    return csv
  } else {
    // Generate HTML format for PDF
    return `
      <div class="header">
        <h1>Shubh Hyundai - Service Dashboard Report</h1>
        <p><strong>Branch:</strong> ${data.branch}</p>
        <p><strong>Generated:</strong> ${timestamp}</p>
      </div>
      
      <div class="section">
        <h2>Summary Metrics</h2>
        <div class="kpi-grid">
          <div class="kpi-card">
            <h3>Total Revenue</h3>
            <p class="value">${data.data?.totalRevenue || 'N/A'}</p>
          </div>
          <div class="kpi-card">
            <h3>Total Jobs</h3>
            <p class="value">${data.data?.totalJobs || 'N/A'}</p>
          </div>
          <div class="kpi-card">
            <h3>Customer Rating</h3>
            <p class="value">${data.data?.customerRating || 'N/A'}</p>
          </div>
          <div class="kpi-card">
            <h3>Efficiency</h3>
            <p class="value">${data.data?.efficiency || 'N/A'}</p>
          </div>
        </div>
      </div>

      ${data.data?.mechanical ? `
        <div class="section">
          <div class="department">
            <h2>Mechanical Service Department</h2>
            <table>
              <tr><th>Metric</th><th>Value</th></tr>
              <tr><td>Free ROs</td><td>${data.data.mechanical.totalROsToday?.free || 0}</td></tr>
              <tr><td>Paid ROs</td><td>${data.data.mechanical.totalROsToday?.paid || 0}</td></tr>
              <tr><td>Running Repair</td><td>${data.data.mechanical.totalROsToday?.runningRepair || 0}</td></tr>
              <tr><td>Labour Value</td><td>₹${(data.data.mechanical.totalROsToday?.labourValue || 0).toLocaleString()}</td></tr>
              <tr><td>Parts Value</td><td>₹${(data.data.mechanical.totalROsToday?.partsValue || 0).toLocaleString()}</td></tr>
            </table>
          </div>
        </div>
      ` : ''}

      ${data.data?.bodyshop ? `
        <div class="section">
          <div class="department">
            <h2>Bodyshop Department</h2>
            <table>
              <tr><th>Metric</th><th>Value</th></tr>
              <tr><td>Major TAT</td><td>${(data.data.bodyshop.turnaroundTime?.major || 0).toFixed(1)} days</td></tr>
              <tr><td>Medium TAT</td><td>${(data.data.bodyshop.turnaroundTime?.medium || 0).toFixed(1)} days</td></tr>
              <tr><td>Minor TAT</td><td>${(data.data.bodyshop.turnaroundTime?.minor || 0).toFixed(1)} days</td></tr>
              <tr><td>Pending Cars</td><td>${data.data.bodyshop.pendingCars?.total || 0}</td></tr>
            </table>
          </div>
        </div>
      ` : ''}

      ${data.data?.spares ? `
        <div class="section">
          <div class="department">
            <h2>Spares Department</h2>
            <table>
              <tr><th>Metric</th><th>Value</th></tr>
              <tr><td>Daily Accessories</td><td>₹${(data.data.spares.dailySales?.accessories || 0).toLocaleString()}</td></tr>
              <tr><td>Daily Spares</td><td>₹${(data.data.spares.dailySales?.spares || 0).toLocaleString()}</td></tr>
              <tr><td>Daily Asking Rate</td><td>${(data.data.spares.dailyAskingRate || 0).toFixed(1)}%</td></tr>
              <tr><td>Monthly Achievement</td><td>${(data.data.spares.monthlyTarget?.achievement || 0).toFixed(1)}%</td></tr>
            </table>
          </div>
        </div>
      ` : ''}
      
      <div class="section">
        <p style="text-align: center; color: #666; font-size: 12px; margin-top: 30px;">
          This report was generated automatically by Shubh Hyundai Service Dashboard
        </p>
      </div>
    `
  }
}