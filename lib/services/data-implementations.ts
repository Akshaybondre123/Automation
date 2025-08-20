import {
  IMetricsService,
  IServiceJobService,
  IServiceAdvisorService,
  IAlertService,
  // New Service Dashboard Interface
  IServiceDashboardService,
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
import {
  mockMetrics,
  recentServiceJobs,
  serviceAdvisors,
  businessAlerts,
  monthlyRevenueData,
  salesByModel,
  // New Service Dashboard Mock Data
  mockServiceDashboardData,
  palanpurBranchData,
  deesaBranchData,
  patanBranchData,
  serviceAlerts,
  mockGDMSData,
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
            sales: mockMetrics.sales.topModelSales,
          },
        },
        service: {
          totalRevenue: { current: mockMetrics.service.totalRevenue },
          jobsCompleted: { current: mockMetrics.service.jobsCompleted },
          avgJobValue: { current: mockMetrics.service.avgJobValue },
          customerSatisfaction: {
            current: mockMetrics.service.customerSatisfaction,
          },
        },
        insurance: {
          totalRevenue: { current: mockMetrics.insurance.totalRevenue },
          policiesTotal: { current: mockMetrics.insurance.policiesTotal },
          renewalRate: { current: mockMetrics.insurance.renewalRate },
          avgPremium: { current: mockMetrics.insurance.avgPremium },
        },
      };

      return {
        success: true,
        data: departmentMetrics,
      };
    } catch (error) {
      return {
        success: false,
        data: {} as DepartmentMetrics,
        errors: ["Failed to fetch department metrics"],
      };
    }
  }

  async getRevenueData(
    department?: string
  ): Promise<ApiResponse<ChartDataPoint[]>> {
    try {
      let data: ChartDataPoint[] = [];

      if (!department || department === "all") {
        data = monthlyRevenueData.map((item) => ({
          label: item.month,
          value: item.sales + item.service + item.insurance,
          metadata: {
            sales: item.sales,
            service: item.service,
            insurance: item.insurance,
          },
        }));
      } else {
        data = monthlyRevenueData.map((item) => ({
          label: item.month,
          value: (item[department as keyof typeof item] as number) || 0,
        }));
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        errors: ["Failed to fetch revenue data"],
      };
    }
  }

  async getTargetProgress(): Promise<ApiResponse<ChartDataPoint[]>> {
    try {
      const data: ChartDataPoint[] = [
        {
          label: "Sales",
          value:
            (mockMetrics.sales.totalRevenue / mockMetrics.sales.target) * 100,
          color: "#3b82f6",
        },
        {
          label: "Service",
          value:
            (mockMetrics.service.totalRevenue / mockMetrics.service.target) *
            100,
          color: "#f59e0b",
        },
        {
          label: "Insurance",
          value:
            (mockMetrics.insurance.totalRevenue /
              mockMetrics.insurance.target) *
            100,
          color: "#84cc16",
        },
      ];

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        errors: ["Failed to fetch target progress"],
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

// NEW: Mock Service Dashboard Service Implementation
export class MockServiceDashboardService implements IServiceDashboardService {
  private dashboardData: ServiceDashboardData = mockServiceDashboardData;

  async getDashboardData(
    filters?: ServiceDashboardFilters
  ): Promise<ApiResponse<ServiceDashboardData>> {
    try {
      // Simulate filtering based on branch and period
      let data = { ...this.dashboardData };

      if (filters?.branch && filters.branch !== "ALL") {
        const branchData = data.branches.find(
          (b) => b.branchName === filters.branch
        );
        if (branchData) {
          data = {
            ...data,
            selectedBranch: filters.branch,
            branches: [branchData],
            consolidated: undefined, // Single branch view doesn't need consolidated data
          };
        }
      } else {
        data.selectedBranch = "ALL";
      }

      if (filters?.period) {
        data.selectedPeriod = filters.period;
      }

      // Update last refreshed timestamp if refreshTimestamp is provided
      if (filters?.refreshTimestamp) {
        data.lastUpdated = filters.refreshTimestamp;

        // Simulate slight data variations on refresh
        data.branches = data.branches.map((branch) => ({
          ...branch,
          branchSummary: {
            ...branch.branchSummary,
            totalRevenue:
              branch.branchSummary.totalRevenue + (Math.random() - 0.5) * 5000,
            efficiency: Math.max(
              75,
              Math.min(
                95,
                branch.branchSummary.efficiency + (Math.random() - 0.5) * 3
              )
            ),
          },
        }));
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        data: {} as ServiceDashboardData,
        errors: ["Failed to fetch service dashboard data"],
      };
    }
  }

  async getBranchMetrics(
    branch: BranchName,
    dateRange?: DateRange
  ): Promise<ApiResponse<BranchMetrics>> {
    try {
      let branchData: BranchMetrics;

      switch (branch) {
        case "Palanpur":
          branchData = palanpurBranchData;
          break;
        case "Deesa":
          branchData = deesaBranchData;
          break;
        case "Patan":
          branchData = patanBranchData;
          break;
        default:
          return {
            success: false,
            data: {} as BranchMetrics,
            errors: ["Invalid branch name"],
          };
      }

      return {
        success: true,
        data: branchData,
      };
    } catch (error) {
      return {
        success: false,
        data: {} as BranchMetrics,
        errors: ["Failed to fetch branch metrics"],
      };
    }
  }

  async getAllBranchesMetrics(
    dateRange?: DateRange
  ): Promise<ApiResponse<BranchMetrics[]>> {
    try {
      return {
        success: true,
        data: [palanpurBranchData, deesaBranchData, patanBranchData],
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        errors: ["Failed to fetch all branches metrics"],
      };
    }
  }

  async getMechanicalServiceData(
    branch?: BranchName | "ALL",
    dateRange?: DateRange
  ): Promise<ApiResponse<MechanicalServiceMetrics>> {
    try {
      if (!branch || branch === "ALL") {
        // Aggregate data from all branches
        const allBranches = [
          palanpurBranchData,
          deesaBranchData,
          patanBranchData,
        ];
        const aggregated: MechanicalServiceMetrics = {
          totalROsToday: {
            free: allBranches.reduce(
              (sum, b) => sum + b.mechanical.totalROsToday.free,
              0
            ),
            paid: allBranches.reduce(
              (sum, b) => sum + b.mechanical.totalROsToday.paid,
              0
            ),
            runningRepair: allBranches.reduce(
              (sum, b) => sum + b.mechanical.totalROsToday.runningRepair,
              0
            ),
            labourValue: allBranches.reduce(
              (sum, b) => sum + b.mechanical.totalROsToday.labourValue,
              0
            ),
            partsValue: allBranches.reduce(
              (sum, b) => sum + b.mechanical.totalROsToday.partsValue,
              0
            ),
            totalValue: allBranches.reduce(
              (sum, b) => sum + b.mechanical.totalROsToday.totalValue,
              0
            ),
          },
          advisorMetrics: allBranches.flatMap(
            (b) => b.mechanical.advisorMetrics
          ),
          bookingConversion: {
            totalBookings: allBranches.reduce(
              (sum, b) => sum + b.mechanical.bookingConversion.totalBookings,
              0
            ),
            roFromBookings: allBranches.reduce(
              (sum, b) => sum + b.mechanical.bookingConversion.roFromBookings,
              0
            ),
            roFromWalkIns: allBranches.reduce(
              (sum, b) => sum + b.mechanical.bookingConversion.roFromWalkIns,
              0
            ),
            conversionRate:
              allBranches.reduce(
                (sum, b) => sum + b.mechanical.bookingConversion.conversionRate,
                0
              ) / allBranches.length,
            trend: {
              bookings: allBranches.reduce(
                (sum, b) => sum + b.mechanical.bookingConversion.trend.bookings,
                0
              ),
              conversions: allBranches.reduce(
                (sum, b) =>
                  sum + b.mechanical.bookingConversion.trend.conversions,
                0
              ),
            },
          },
          dailyTrends: palanpurBranchData.mechanical.dailyTrends, // Use main branch trends for consolidated view
        };

        return {
          success: true,
          data: aggregated,
        };
      } else {
        const branchResponse = await this.getBranchMetrics(branch);
        if (!branchResponse.success) {
          return {
            success: false,
            data: {} as MechanicalServiceMetrics,
            errors: branchResponse.errors,
          };
        }

        return {
          success: true,
          data: branchResponse.data.mechanical,
        };
      }
    } catch (error) {
      return {
        success: false,
        data: {} as MechanicalServiceMetrics,
        errors: ["Failed to fetch mechanical service data"],
      };
    }
  }

  async getBodyshopData(
    branch?: BranchName | "ALL",
    dateRange?: DateRange
  ): Promise<ApiResponse<BodyshopMetrics>> {
    try {
      if (!branch || branch === "ALL") {
        // Aggregate data from all branches
        const allBranches = [
          palanpurBranchData,
          deesaBranchData,
          patanBranchData,
        ];
        const aggregated: BodyshopMetrics = {
          turnaroundTime: {
            major:
              allBranches.reduce(
                (sum, b) => sum + b.bodyshop.turnaroundTime.major,
                0
              ) / allBranches.length,
            medium:
              allBranches.reduce(
                (sum, b) => sum + b.bodyshop.turnaroundTime.medium,
                0
              ) / allBranches.length,
            minor:
              allBranches.reduce(
                (sum, b) => sum + b.bodyshop.turnaroundTime.minor,
                0
              ) / allBranches.length,
            averageOverall:
              allBranches.reduce(
                (sum, b) => sum + b.bodyshop.turnaroundTime.averageOverall,
                0
              ) / allBranches.length,
          },
          pendingCars: {
            major: allBranches.reduce(
              (sum, b) => sum + b.bodyshop.pendingCars.major,
              0
            ),
            medium: allBranches.reduce(
              (sum, b) => sum + b.bodyshop.pendingCars.medium,
              0
            ),
            minor: allBranches.reduce(
              (sum, b) => sum + b.bodyshop.pendingCars.minor,
              0
            ),
            total: allBranches.reduce(
              (sum, b) => sum + b.bodyshop.pendingCars.total,
              0
            ),
          },
          pendingReasons: {
            parts: allBranches.reduce(
              (sum, b) => sum + b.bodyshop.pendingReasons.parts,
              0
            ),
            insurance: allBranches.reduce(
              (sum, b) => sum + b.bodyshop.pendingReasons.insurance,
              0
            ),
            customer: allBranches.reduce(
              (sum, b) => sum + b.bodyshop.pendingReasons.customer,
              0
            ),
            technical: allBranches.reduce(
              (sum, b) => sum + b.bodyshop.pendingReasons.technical,
              0
            ),
          },
          advisorPerformance: allBranches.flatMap(
            (b) => b.bodyshop.advisorPerformance
          ),
          workloadDistribution: {
            major:
              allBranches.reduce(
                (sum, b) => sum + b.bodyshop.workloadDistribution.major,
                0
              ) / allBranches.length,
            medium:
              allBranches.reduce(
                (sum, b) => sum + b.bodyshop.workloadDistribution.medium,
                0
              ) / allBranches.length,
            minor:
              allBranches.reduce(
                (sum, b) => sum + b.bodyshop.workloadDistribution.minor,
                0
              ) / allBranches.length,
          },
          monthlyTargets: {
            tatTarget:
              allBranches.reduce(
                (sum, b) => sum + b.bodyshop.monthlyTargets.tatTarget,
                0
              ) / allBranches.length,
            currentTAT:
              allBranches.reduce(
                (sum, b) => sum + b.bodyshop.monthlyTargets.currentTAT,
                0
              ) / allBranches.length,
            completionRate:
              allBranches.reduce(
                (sum, b) => sum + b.bodyshop.monthlyTargets.completionRate,
                0
              ) / allBranches.length,
          },
        };

        return {
          success: true,
          data: aggregated,
        };
      } else {
        const branchResponse = await this.getBranchMetrics(branch);
        if (!branchResponse.success) {
          return {
            success: false,
            data: {} as BodyshopMetrics,
            errors: branchResponse.errors,
          };
        }

        return {
          success: true,
          data: branchResponse.data.bodyshop,
        };
      }
    } catch (error) {
      return {
        success: false,
        data: {} as BodyshopMetrics,
        errors: ["Failed to fetch bodyshop data"],
      };
    }
  }

  async getSparesData(
    branch?: BranchName | "ALL",
    dateRange?: DateRange
  ): Promise<ApiResponse<SparesMetrics>> {
    try {
      if (!branch || branch === "ALL") {
        // Aggregate data from all branches
        const allBranches = [
          palanpurBranchData,
          deesaBranchData,
          patanBranchData,
        ];
        const aggregated: SparesMetrics = {
          dailySales: {
            accessories: allBranches.reduce(
              (sum, b) => sum + b.spares.dailySales.accessories,
              0
            ),
            spares: allBranches.reduce(
              (sum, b) => sum + b.spares.dailySales.spares,
              0
            ),
            total: allBranches.reduce(
              (sum, b) => sum + b.spares.dailySales.total,
              0
            ),
            margin:
              allBranches.reduce(
                (sum, b) => sum + b.spares.dailySales.margin,
                0
              ) / allBranches.length,
          },
          monthlyTarget: {
            current: allBranches.reduce(
              (sum, b) => sum + b.spares.monthlyTarget.current,
              0
            ),
            target: allBranches.reduce(
              (sum, b) => sum + b.spares.monthlyTarget.target,
              0
            ),
            achievement:
              allBranches.reduce(
                (sum, b) => sum + b.spares.monthlyTarget.achievement,
                0
              ) / allBranches.length,
            remainingDays: Math.max(
              ...allBranches.map((b) => b.spares.monthlyTarget.remainingDays)
            ),
            dailyRequired: allBranches.reduce(
              (sum, b) => sum + b.spares.monthlyTarget.dailyRequired,
              0
            ),
          },
          dailyAskingRate:
            allBranches.reduce((sum, b) => sum + b.spares.dailyAskingRate, 0) /
            allBranches.length,
          topSellingItems: palanpurBranchData.spares.topSellingItems, // Use main branch data for consolidated
          categoryBreakdown: palanpurBranchData.spares.categoryBreakdown, // Use main branch data for consolidated
        };

        return {
          success: true,
          data: aggregated,
        };
      } else {
        const branchResponse = await this.getBranchMetrics(branch);
        if (!branchResponse.success) {
          return {
            success: false,
            data: {} as SparesMetrics,
            errors: branchResponse.errors,
          };
        }

        return {
          success: true,
          data: branchResponse.data.spares,
        };
      }
    } catch (error) {
      return {
        success: false,
        data: {} as SparesMetrics,
        errors: ["Failed to fetch spares data"],
      };
    }
  }

  async getGDMSData(
    date?: Date,
    branch?: BranchName
  ): Promise<ApiResponse<GDMSROData[]>> {
    try {
      let filteredData = [...mockGDMSData];

      if (branch) {
        filteredData = filteredData.filter((item) => item.branch === branch);
      }

      if (date) {
        const targetDate = date.toDateString();
        filteredData = filteredData.filter(
          (item) => item.date.toDateString() === targetDate
        );
      }

      return {
        success: true,
        data: filteredData,
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        errors: ["Failed to fetch GDMS data"],
      };
    }
  }

  async getServiceAlerts(
    branch?: BranchName,
    department?: string
  ): Promise<ApiResponse<ServiceAlert[]>> {
    try {
      let filteredAlerts = [...serviceAlerts];

      if (branch) {
        filteredAlerts = filteredAlerts.filter(
          (alert) => !alert.branch || alert.branch === branch
        );
      }

      if (department) {
        filteredAlerts = filteredAlerts.filter(
          (alert) => alert.department === department
        );
      }

      return {
        success: true,
        data: filteredAlerts,
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        errors: ["Failed to fetch service alerts"],
      };
    }
  }

  async refreshDashboardData(): Promise<ApiResponse<boolean>> {
    try {
      // Simulate data refresh - in real implementation, this would trigger data reload
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate API delay

      // Update timestamp
      this.dashboardData.lastUpdated = new Date();

      return {
        success: true,
        data: true,
      };
    } catch (error) {
      return {
        success: false,
        data: false,
        errors: ["Failed to refresh dashboard data"],
      };
    }
  }
}
