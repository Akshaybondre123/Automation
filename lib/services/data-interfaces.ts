import {
  DepartmentMetrics,
  ServiceJob,
  ServiceAdvisor,
  Alert,
  ChartDataPoint,
  ApiResponse,
  PaginatedResponse,
} from "@/lib/types";

// Data Service Interfaces
export interface IMetricsService {
  getDepartmentMetrics(): Promise<ApiResponse<DepartmentMetrics>>;
  getRevenueData(department?: string): Promise<ApiResponse<ChartDataPoint[]>>;
  getTargetProgress(): Promise<ApiResponse<ChartDataPoint[]>>;
}

export interface IServiceJobService {
  getJobs(filters?: JobFilters): Promise<PaginatedResponse<ServiceJob>>;
  getJobById(id: string): Promise<ApiResponse<ServiceJob>>;
  updateJobStatus(id: string, status: string): Promise<ApiResponse<ServiceJob>>;
  createJob(job: Omit<ServiceJob, "id">): Promise<ApiResponse<ServiceJob>>;
}

export interface IServiceAdvisorService {
  getAdvisors(): Promise<ApiResponse<ServiceAdvisor[]>>;
  getAdvisorById(id: number): Promise<ApiResponse<ServiceAdvisor>>;
  getAdvisorStats(id: number): Promise<ApiResponse<AdvisorStats>>;
}

export interface IAlertService {
  getAlerts(filters?: AlertFilters): Promise<PaginatedResponse<Alert>>;
  markAsRead(id: string): Promise<ApiResponse<void>>;
  dismissAlert(id: string): Promise<ApiResponse<void>>;
  createAlert(
    alert: Omit<Alert, "id" | "timestamp" | "isRead">
  ): Promise<ApiResponse<Alert>>;
}

// Filter and Stats Types
export interface JobFilters {
  status?: string[];
  advisor?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  search?: string;
}

export interface AlertFilters {
  type?: string[];
  priority?: string[];
  isRead?: boolean;
}

export interface AdvisorStats {
  totalJobs: number;
  totalRevenue: number;
  avgRating: number;
  efficiency: number;
  monthlyTrend: ChartDataPoint[];
}
