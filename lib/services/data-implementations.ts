import {
  IMetricsService,
  IServiceJobService,
  IServiceAdvisorService,
  IAlertService,
  JobFilters,
  AlertFilters,
  AdvisorStats,
} from "./data-interfaces";
import {
  DepartmentMetrics,
  ServiceJob,
  ServiceAdvisor,
  Alert,
  ChartDataPoint,
  ApiResponse,
  PaginatedResponse,
} from "@/lib/types";
import {
  mockMetrics,
  recentServiceJobs,
  serviceAdvisors,
  businessAlerts,
  monthlyRevenueData,
  salesByModel,
} from "@/lib/mock-data";

// Mock Metrics Service Implementation
export class MockMetricsService implements IMetricsService {
  async getDepartmentMetrics(): Promise<ApiResponse<DepartmentMetrics>> {
    // For mock, return immediately without delay
    try {
      const departmentMetrics: DepartmentMetrics = {
        sales: {
          totalRevenue: { current: mockMetrics.sales.totalRevenue },
          unitsTotal: { current: mockMetrics.sales.unitsTotal },
          avgDealValue: { current: mockMetrics.sales.avgDealValue },
          topModel: {
            name: mockMetrics.sales.topModel,
            sales: mockMetrics.sales.topModelSales
          }
        },
        service: {
          totalRevenue: { current: mockMetrics.service.totalRevenue },
          jobsCompleted: { current: mockMetrics.service.jobsCompleted },
          avgJobValue: { current: mockMetrics.service.avgJobValue },
          customerSatisfaction: { current: mockMetrics.service.customerSatisfaction }
        },
        insurance: {
          totalRevenue: { current: mockMetrics.insurance.totalRevenue },
          policiesTotal: { current: mockMetrics.insurance.policiesTotal },
          renewalRate: { current: mockMetrics.insurance.renewalRate },
          avgPremium: { current: mockMetrics.insurance.avgPremium }
        }
      };

      return {
        success: true,
        data: departmentMetrics
      };
    } catch (error) {
      return {
        success: false,
        data: {} as DepartmentMetrics,
        errors: ['Failed to fetch department metrics']
      };
    }
  }

  async getRevenueData(department?: string): Promise<ApiResponse<ChartDataPoint[]>> {
    try {
      let data: ChartDataPoint[] = [];

      if (!department || department === 'all') {
        data = monthlyRevenueData.map(item => ({
          label: item.month,
          value: item.sales + item.service + item.insurance,
          metadata: { sales: item.sales, service: item.service, insurance: item.insurance }
        }));
      } else {
        data = monthlyRevenueData.map(item => ({
          label: item.month,
          value: item[department as keyof typeof item] as number || 0
        }));
      }

      return {
        success: true,
        data
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        errors: ['Failed to fetch revenue data']
      };
    }
  }

  async getTargetProgress(): Promise<ApiResponse<ChartDataPoint[]>> {
    try {
      const data: ChartDataPoint[] = [
        {
          label: 'Sales',
          value: (mockMetrics.sales.totalRevenue / mockMetrics.sales.target) * 100,
          color: '#3b82f6'
        },
        {
          label: 'Service',
          value: (mockMetrics.service.totalRevenue / mockMetrics.service.target) * 100,
          color: '#f59e0b'
        },
        {
          label: 'Insurance',
          value: (mockMetrics.insurance.totalRevenue / mockMetrics.insurance.target) * 100,
          color: '#84cc16'
        }
      ];

      return {
        success: true,
        data
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        errors: ['Failed to fetch target progress']
      };
    }
  }
}

// Mock Service Job Service Implementation
export class MockServiceJobService implements IServiceJobService {
  private jobs: ServiceJob[] = recentServiceJobs.map((job) => ({
    id: job.id,
    customer: { name: job.customer, phone: job.phone },
    vehicle: {
      model: job.vehicle,
      year: parseInt(job.regNo.split(" ")[2]) || 2023,
      registrationNumber: job.regNo,
    },
    service: { type: job.service.split(" + ")[0], description: job.service },
    status: job.status as any,
    advisor: {
      id: 1,
      name: job.advisor,
      specialization: "General",
      experience: "5 years",
      rating: 4.5,
      efficiency: 90,
      stats: { jobs: 45, revenue: 180000 },
    },
    timeline: {
      startTime: job.startTime,
      completedTime: job.completedTime,
      estimatedCompletion: job.estimatedCompletion,
      scheduledTime: job.scheduledTime,
      estimatedDuration: job.estimatedDuration,
      nextService: job.nextService,
    },
    amount: job.amount,
    progress: job.progress,
  }));

  async getJobs(filters?: JobFilters): Promise<PaginatedResponse<ServiceJob>> {
    try {
      let filteredJobs = [...this.jobs];

      // Apply filters
      if (filters?.status && filters.status.length > 0) {
        filteredJobs = filteredJobs.filter((job) =>
          filters.status!.includes(job.status)
        );
      }

      if (filters?.advisor) {
        filteredJobs = filteredJobs.filter((job) =>
          job.advisor.name
            .toLowerCase()
            .includes(filters.advisor!.toLowerCase())
        );
      }

      if (filters?.search) {
        const search = filters.search.toLowerCase();
        filteredJobs = filteredJobs.filter(
          (job) =>
            job.customer.name.toLowerCase().includes(search) ||
            job.vehicle.model.toLowerCase().includes(search) ||
            job.service.description.toLowerCase().includes(search)
        );
      }

      const page = 1;
      const limit = 20;
      const total = filteredJobs.length;
      const totalPages = Math.ceil(total / limit);
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedJobs = filteredJobs.slice(startIndex, endIndex);

      return {
        success: true,
        data: paginatedJobs,
        pagination: { page, limit, total, totalPages },
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        errors: ["Failed to fetch service jobs"],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
      };
    }
  }

  async getJobById(id: string): Promise<ApiResponse<ServiceJob>> {
    try {
      const job = this.jobs.find((j) => j.id === id);

      if (!job) {
        return {
          success: false,
          data: {} as ServiceJob,
          errors: ["Job not found"],
        };
      }

      return {
        success: true,
        data: job,
      };
    } catch (error) {
      return {
        success: false,
        data: {} as ServiceJob,
        errors: ["Failed to fetch job details"],
      };
    }
  }

  async updateJobStatus(
    id: string,
    status: string
  ): Promise<ApiResponse<ServiceJob>> {
    try {
      const jobIndex = this.jobs.findIndex((j) => j.id === id);

      if (jobIndex === -1) {
        return {
          success: false,
          data: {} as ServiceJob,
          errors: ["Job not found"],
        };
      }

      this.jobs[jobIndex] = {
        ...this.jobs[jobIndex],
        status: status as any,
      };

      return {
        success: true,
        data: this.jobs[jobIndex],
      };
    } catch (error) {
      return {
        success: false,
        data: {} as ServiceJob,
        errors: ["Failed to update job status"],
      };
    }
  }

  async createJob(
    job: Omit<ServiceJob, "id">
  ): Promise<ApiResponse<ServiceJob>> {
    try {
      const newJob: ServiceJob = {
        ...job,
        id: `SVC-${Date.now()}`,
      };

      this.jobs.unshift(newJob);

      return {
        success: true,
        data: newJob,
      };
    } catch (error) {
      return {
        success: false,
        data: {} as ServiceJob,
        errors: ["Failed to create job"],
      };
    }
  }
}

// Mock Service Advisor Service Implementation
export class MockServiceAdvisorService implements IServiceAdvisorService {
  async getAdvisors(): Promise<ApiResponse<ServiceAdvisor[]>> {
    try {
      const advisors: ServiceAdvisor[] = serviceAdvisors.map((advisor) => ({
        id: advisor.id,
        name: advisor.name,
        specialization: advisor.specialization,
        experience: advisor.experience,
        rating: advisor.rating,
        efficiency: advisor.efficiency,
        avatar: advisor.avatar,
        stats: {
          jobs: advisor.jobs,
          revenue: advisor.revenue,
        },
      }));

      return {
        success: true,
        data: advisors,
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        errors: ["Failed to fetch service advisors"],
      };
    }
  }

  async getAdvisorById(id: number): Promise<ApiResponse<ServiceAdvisor>> {
    try {
      const advisor = serviceAdvisors.find((a) => a.id === id);

      if (!advisor) {
        return {
          success: false,
          data: {} as ServiceAdvisor,
          errors: ["Advisor not found"],
        };
      }

      const advisorData: ServiceAdvisor = {
        id: advisor.id,
        name: advisor.name,
        specialization: advisor.specialization,
        experience: advisor.experience,
        rating: advisor.rating,
        efficiency: advisor.efficiency,
        avatar: advisor.avatar,
        stats: {
          jobs: advisor.jobs,
          revenue: advisor.revenue,
        },
      };

      return {
        success: true,
        data: advisorData,
      };
    } catch (error) {
      return {
        success: false,
        data: {} as ServiceAdvisor,
        errors: ["Failed to fetch advisor details"],
      };
    }
  }

  async getAdvisorStats(id: number): Promise<ApiResponse<AdvisorStats>> {
    try {
      const advisor = serviceAdvisors.find((a) => a.id === id);

      if (!advisor) {
        return {
          success: false,
          data: {} as AdvisorStats,
          errors: ["Advisor not found"],
        };
      }

      const stats: AdvisorStats = {
        totalJobs: advisor.jobs,
        totalRevenue: advisor.revenue,
        avgRating: advisor.rating,
        efficiency: advisor.efficiency,
        monthlyTrend: [
          { label: "Jan", value: advisor.revenue * 0.8 },
          { label: "Feb", value: advisor.revenue * 0.9 },
          { label: "Mar", value: advisor.revenue * 1.1 },
          { label: "Apr", value: advisor.revenue * 1.0 },
          { label: "May", value: advisor.revenue * 1.2 },
        ],
      };

      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      return {
        success: false,
        data: {} as AdvisorStats,
        errors: ["Failed to fetch advisor stats"],
      };
    }
  }
}

// Mock Alert Service Implementation
export class MockAlertService implements IAlertService {
  private alerts: Alert[] = businessAlerts.map((alert, index) => ({
    id: `alert-${index + 1}`,
    type: alert.type as any,
    priority: alert.priority as any,
    message: alert.message,
    action: alert.action,
    timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
    isRead: Math.random() > 0.3,
  }));

  async getAlerts(filters?: AlertFilters): Promise<PaginatedResponse<Alert>> {
    try {
      let filteredAlerts = [...this.alerts];

      // Apply filters
      if (filters?.type && filters.type.length > 0) {
        filteredAlerts = filteredAlerts.filter((alert) =>
          filters.type!.includes(alert.type)
        );
      }

      if (filters?.priority && filters.priority.length > 0) {
        filteredAlerts = filteredAlerts.filter((alert) =>
          filters.priority!.includes(alert.priority)
        );
      }

      if (filters?.isRead !== undefined) {
        filteredAlerts = filteredAlerts.filter(
          (alert) => alert.isRead === filters.isRead
        );
      }

      // Sort by timestamp (newest first)
      filteredAlerts.sort(
        (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
      );

      const page = 1;
      const limit = 10;
      const total = filteredAlerts.length;
      const totalPages = Math.ceil(total / limit);
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedAlerts = filteredAlerts.slice(startIndex, endIndex);

      return {
        success: true,
        data: paginatedAlerts,
        pagination: { page, limit, total, totalPages },
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        errors: ["Failed to fetch alerts"],
        pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
      };
    }
  }

  async markAsRead(id: string): Promise<ApiResponse<void>> {
    try {
      const alertIndex = this.alerts.findIndex((a) => a.id === id);

      if (alertIndex === -1) {
        return {
          success: false,
          data: undefined,
          errors: ["Alert not found"],
        };
      }

      this.alerts[alertIndex].isRead = true;

      return {
        success: true,
        data: undefined,
      };
    } catch (error) {
      return {
        success: false,
        data: undefined,
        errors: ["Failed to mark alert as read"],
      };
    }
  }

  async dismissAlert(id: string): Promise<ApiResponse<void>> {
    try {
      const alertIndex = this.alerts.findIndex((a) => a.id === id);

      if (alertIndex === -1) {
        return {
          success: false,
          data: undefined,
          errors: ["Alert not found"],
        };
      }

      this.alerts.splice(alertIndex, 1);

      return {
        success: true,
        data: undefined,
      };
    } catch (error) {
      return {
        success: false,
        data: undefined,
        errors: ["Failed to dismiss alert"],
      };
    }
  }

  async createAlert(
    alert: Omit<Alert, "id" | "timestamp" | "isRead">
  ): Promise<ApiResponse<Alert>> {
    try {
      const newAlert: Alert = {
        ...alert,
        id: `alert-${Date.now()}`,
        timestamp: new Date(),
        isRead: false,
      };

      this.alerts.unshift(newAlert);

      return {
        success: true,
        data: newAlert,
      };
    } catch (error) {
      return {
        success: false,
        data: {} as Alert,
        errors: ["Failed to create alert"],
      };
    }
  }
}
