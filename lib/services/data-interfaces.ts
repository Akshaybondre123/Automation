import {
  DepartmentMetrics,
  ServiceJob,
  ServiceAdvisor,
  Alert,
  ChartDataPoint,
  ApiResponse,
  PaginatedResponse,
  // New Service Dashboard Types
  ServiceDashboardData,
  BranchMetrics,
  MechanicalServiceMetrics,
  BodyshopMetrics,
  SparesMetrics,
  ServiceDashboardFilters,
  BranchName,
  DateRange,
  GDMSROData,
  ServiceAlert,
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

// New Service Dashboard Interfaces
export interface IServiceDashboardService {
  // Main dashboard data
  getDashboardData(
    filters?: ServiceDashboardFilters
  ): Promise<ApiResponse<ServiceDashboardData>>;

  // Branch specific data
  getBranchMetrics(
    branch: BranchName,
    dateRange?: DateRange
  ): Promise<ApiResponse<BranchMetrics>>;
  getAllBranchesMetrics(
    dateRange?: DateRange
  ): Promise<ApiResponse<BranchMetrics[]>>;

  // Department specific data
  getMechanicalServiceData(
    branch?: BranchName | "ALL",
    dateRange?: DateRange
  ): Promise<ApiResponse<MechanicalServiceMetrics>>;
  getBodyshopData(
    branch?: BranchName | "ALL",
    dateRange?: DateRange
  ): Promise<ApiResponse<BodyshopMetrics>>;
  getSparesData(
    branch?: BranchName | "ALL",
    dateRange?: DateRange
  ): Promise<ApiResponse<SparesMetrics>>;

  // GDMS Integration (for future)
  getGDMSData(
    date?: Date,
    branch?: BranchName
  ): Promise<ApiResponse<GDMSROData[]>>;

  // Service specific alerts
  getServiceAlerts(
    branch?: BranchName,
    department?: string
  ): Promise<ApiResponse<ServiceAlert[]>>;

  // Refresh data (mock implementation)
  refreshDashboardData(): Promise<ApiResponse<boolean>>;
}
