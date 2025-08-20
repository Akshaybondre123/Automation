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
