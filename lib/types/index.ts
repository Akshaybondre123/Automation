// Core Domain Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  permissions: Permission[];
}

export type UserRole = "admin" | "service" | "sales" | "insurance";

export interface Permission {
  resource: string;
  actions: string[];
}

// Metrics Domain
export interface MetricValue {
  current: number;
  previous?: number;
  target?: number;
  change?: number;
  changeType?: "increase" | "decrease" | "neutral";
}

export interface DepartmentMetrics {
  sales: SalesMetrics;
  service: ServiceMetrics;
  insurance: InsuranceMetrics;
}

export interface SalesMetrics {
  totalRevenue: MetricValue;
  unitsTotal: MetricValue;
  avgDealValue: MetricValue;
  topModel: {
    name: string;
    sales: number;
  };
}

export interface ServiceMetrics {
  totalRevenue: MetricValue;
  jobsCompleted: MetricValue;
  avgJobValue: MetricValue;
  customerSatisfaction: MetricValue;
}

export interface InsuranceMetrics {
  totalRevenue: MetricValue;
  policiesTotal: MetricValue;
  renewalRate: MetricValue;
  avgPremium: MetricValue;
}

// Service Domain
export interface ServiceJob {
  id: string;
  customer: Customer;
  vehicle: Vehicle;
  service: ServiceDetails;
  status: ServiceStatus;
  advisor: ServiceAdvisor;
  timeline: ServiceTimeline;
  amount: number;
  progress?: number;
}

export interface Customer {
  name: string;
  phone: string;
}

export interface Vehicle {
  model: string;
  year: number;
  registrationNumber: string;
}

export interface ServiceDetails {
  type: string;
  description: string;
}

export type ServiceStatus =
  | "pending"
  | "in-progress"
  | "completed"
  | "cancelled";

export interface ServiceAdvisor {
  id: number;
  name: string;
  specialization: string;
  experience: string;
  rating: number;
  efficiency: number;
  avatar?: string;
  stats: {
    jobs: number;
    revenue: number;
  };
}

export interface ServiceTimeline {
  startTime?: string;
  completedTime?: string;
  estimatedCompletion?: string;
  scheduledTime?: string;
  estimatedDuration?: string;
  nextService?: string;
}

// Alert System
export interface Alert {
  id: string;
  type: AlertType;
  priority: AlertPriority;
  message: string;
  action: string;
  timestamp: Date;
  isRead: boolean;
}

export type AlertType = "warning" | "success" | "info" | "error";
export type AlertPriority = "high" | "medium" | "low";

// Chart Data
export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
  metadata?: Record<string, any>;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// UI Component Props
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface LoadingState {
  isLoading: boolean;
  error?: string | null;
}

// Service Dashboard Specific Types
export type BranchName = "Palanpur" | "Deesa" | "Patan";

export interface DateRange {
  start: Date;
  end: Date;
}

// Mechanical Service Department Types
export interface ROMetrics {
  free: number;
  paid: number;
  runningRepair: number;
  labourValue: number;
  partsValue: number;
  totalValue: number;
}

export interface AdvisorDailyMetrics {
  advisorId: number;
  advisorName: string;
  roCount: number;
  labourAmount: number;
  partsAmount: number;
  avgLabourPerRO: number;
  askingRate: number;
  dailyTrend: "up" | "down" | "neutral";
  efficiency: number;
}

export interface BookingConversion {
  totalBookings: number;
  roFromBookings: number;
  roFromWalkIns: number;
  conversionRate: number;
  trend: {
    bookings: number;
    conversions: number;
  };
}

export interface MechanicalServiceMetrics {
  totalROsToday: ROMetrics;
  advisorMetrics: AdvisorDailyMetrics[];
  bookingConversion: BookingConversion;
  dailyTrends: {
    date: string;
    roCount: number;
    revenue: number;
  }[];
}

// Bodyshop Department Types
export interface TurnaroundTime {
  major: number; // in days
  medium: number;
  minor: number;
  averageOverall: number;
}

export interface PendingCars {
  major: number;
  medium: number;
  minor: number;
  total: number;
}

export interface PendingReasons {
  parts: number;
  insurance: number;
  customer: number;
  technical: number;
}

export interface BodyshopAdvisorMetrics {
  advisorId: number;
  advisorName: string;
  roCount: number;
  labourAmount: number;
  partsAmount: number;
  efficiency: number;
  avgTAT: number;
  specialization: "Major" | "Medium" | "Minor" | "All";
}

export interface BodyshopMetrics {
  turnaroundTime: TurnaroundTime;
  pendingCars: PendingCars;
  pendingReasons: PendingReasons;
  advisorPerformance: BodyshopAdvisorMetrics[];
  workloadDistribution: {
    major: number;
    medium: number;
    minor: number;
  };
  monthlyTargets: {
    tatTarget: number;
    currentTAT: number;
    completionRate: number;
  };
}

// Spares Department Types
export interface DailySales {
  accessories: number;
  spares: number;
  total: number;
  margin: number;
}

export interface MonthlyTarget {
  current: number;
  target: number;
  achievement: number; // percentage
  remainingDays: number;
  dailyRequired: number;
}

export interface SparesMetrics {
  dailySales: DailySales;
  monthlyTarget: MonthlyTarget;
  dailyAskingRate: number;
  topSellingItems: {
    name: string;
    quantity: number;
    revenue: number;
  }[];
  categoryBreakdown: {
    category: string;
    sales: number;
    percentage: number;
  }[];
}

// Branch Level Metrics
export interface BranchMetrics {
  branchName: BranchName;
  mechanical: MechanicalServiceMetrics;
  bodyshop: BodyshopMetrics;
  spares: SparesMetrics;
  branchSummary: {
    totalRevenue: number;
    totalJobs: number;
    customerSatisfaction: number;
    efficiency: number;
  };
}

// Consolidated Service Dashboard Data
export interface ServiceDashboardData {
  selectedBranch: BranchName | "ALL";
  selectedPeriod: "daily" | "weekly" | "monthly";
  lastUpdated: Date;
  branches: BranchMetrics[];
  consolidated?: {
    totalRevenue: number;
    totalJobs: number;
    avgCustomerSatisfaction: number;
    avgEfficiency: number;
    topPerformingBranch: BranchName;
    alerts: ServiceAlert[];
  };
}

// Service Specific Alerts
export interface ServiceAlert extends Omit<Alert, "type"> {
  type: "performance" | "target" | "efficiency" | "customer" | "inventory";
  department: "mechanical" | "bodyshop" | "spares";
  branch?: BranchName;
  metric?: string;
  threshold?: number;
  currentValue?: number;
}

// GDMS Data Structure (for future integration)
export interface GDMSROData {
  roNumber: string;
  date: Date;
  customerName: string;
  vehicleModel: string;
  advisorName: string;
  labourAmount: number;
  partsAmount: number;
  totalAmount: number;
  status: "open" | "closed" | "pending";
  jobType: "free" | "paid" | "running_repair";
  branch: BranchName;
}

// Filter Types for Service Dashboard
export interface ServiceDashboardFilters {
  branch?: BranchName | "ALL";
  dateRange?: DateRange;
  department?: "mechanical" | "bodyshop" | "spares" | "all";
  advisor?: string;
  period?: "daily" | "weekly" | "monthly";
  refreshTimestamp?: Date;
}
