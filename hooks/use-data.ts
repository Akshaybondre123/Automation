import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  DepartmentMetrics,
  ServiceJob,
  ServiceAdvisor,
  Alert,
  ChartDataPoint,
  LoadingState,
  // New Service Dashboard Types
  ServiceDashboardData,
  BranchMetrics,
  MechanicalServiceMetrics,
  BodyshopMetrics,
  SparesMetrics,
  ServiceDashboardFilters,
  BranchName,
  ServiceAlert,
} from "@/lib/types";
import {
  getMetricsService,
  getServiceJobService,
  getServiceAdvisorService,
  getAlertService,
  getErrorService,
  // New Service Dashboard Service
  getServiceDashboardService,
} from "@/lib/services/container";
import {
  JobFilters,
  AlertFilters,
  AdvisorStats,
} from "@/lib/services/data-interfaces";

/**
 * Hook for managing department metrics
 */
export function useMetrics() {
  const [metrics, setMetrics] = useState<DepartmentMetrics | null>(null);
  const [revenueData, setRevenueData] = useState<ChartDataPoint[]>([]);
  const [targetProgress, setTargetProgress] = useState<ChartDataPoint[]>([]);
  const [state, setState] = useState<LoadingState>({
    isLoading: false,
    error: null,
  });

  const metricsService = getMetricsService();
  const errorService = getErrorService();

  const fetchMetrics = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      const [metricsResponse, revenueResponse, targetsResponse] =
        await Promise.all([
          metricsService.getDepartmentMetrics(),
          metricsService.getRevenueData(),
          metricsService.getTargetProgress(),
        ]);

      if (!metricsResponse.success) {
        throw new Error(
          metricsResponse.errors?.join(", ") || "Failed to fetch metrics"
        );
      }
      if (!revenueResponse.success) {
        throw new Error(
          revenueResponse.errors?.join(", ") || "Failed to fetch revenue data"
        );
      }
      if (!targetsResponse.success) {
        throw new Error(
          targetsResponse.errors?.join(", ") ||
            "Failed to fetch target progress"
        );
      }

      setMetrics(metricsResponse.data);
      setRevenueData(revenueResponse.data);
      setTargetProgress(targetsResponse.data);
      setState((prev) => ({ ...prev, isLoading: false }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch metrics";
      setState((prev) => ({ ...prev, error: errorMessage, isLoading: false }));
      errorService.handleError(error as Error);
    }
  }, [metricsService, errorService]);

  const getRevenueByDepartment = useCallback(
    async (department: string) => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        const response = await metricsService.getRevenueData(department);
        if (!response.success) {
          throw new Error(
            response.errors?.join(", ") || "Failed to fetch department revenue"
          );
        }

        setRevenueData(response.data);
        setState((prev) => ({ ...prev, isLoading: false }));
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to fetch department revenue";
        setState((prev) => ({
          ...prev,
          error: errorMessage,
          isLoading: false,
        }));
        errorService.handleError(error as Error);
      }
    },
    [metricsService, errorService]
  );

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  return {
    metrics,
    revenueData,
    targetProgress,
    loading: state.isLoading,
    error: state.error,
    refetch: fetchMetrics,
    getRevenueByDepartment,
  };
}

/**
 * Hook for managing service jobs
 */
export function useServiceJobs(filters?: JobFilters) {
  const [jobs, setJobs] = useState<ServiceJob[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [state, setState] = useState<LoadingState>({
    isLoading: false,
    error: null,
  });

  const serviceJobService = getServiceJobService();
  const errorService = getErrorService();

  // Memoize filters to prevent unnecessary re-renders
  const memoizedFilters = useMemo(
    () => filters,
    [
      filters?.status?.join(",") || "",
      filters?.advisor || "",
      filters?.dateRange?.start?.toISOString() || "",
      filters?.dateRange?.end?.toISOString() || "",
      filters?.search || "",
    ]
  );

  const fetchJobs = useCallback(
    async (newFilters?: JobFilters) => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        const response = await serviceJobService.getJobs(
          newFilters || memoizedFilters
        );
        if (!response.success) {
          throw new Error(
            response.errors?.join(", ") || "Failed to fetch service jobs"
          );
        }

        setJobs(response.data);
        setPagination(response.pagination);
        setState((prev) => ({ ...prev, isLoading: false }));
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to fetch service jobs";
        setState((prev) => ({
          ...prev,
          error: errorMessage,
          isLoading: false,
        }));
        errorService.handleError(error as Error);
      }
    },
    [serviceJobService, errorService, memoizedFilters]
  );

  const updateJobStatus = useCallback(
    async (jobId: string, status: string) => {
      try {
        const response = await serviceJobService.updateJobStatus(jobId, status);
        if (!response.success) {
          throw new Error(
            response.errors?.join(", ") || "Failed to update job status"
          );
        }

        // Update the job in the local state
        setJobs((prev) =>
          prev.map((job) => (job.id === jobId ? response.data : job))
        );

        return response.data;
      } catch (error) {
        errorService.handleError(error as Error);
        throw error;
      }
    },
    [serviceJobService, errorService]
  );

  const createJob = useCallback(
    async (job: Omit<ServiceJob, "id">) => {
      try {
        const response = await serviceJobService.createJob(job);
        if (!response.success) {
          throw new Error(
            response.errors?.join(", ") || "Failed to create job"
          );
        }

        // Add the new job to the local state
        setJobs((prev) => [response.data, ...prev]);
        setPagination((prev) => ({ ...prev, total: prev.total + 1 }));

        return response.data;
      } catch (error) {
        errorService.handleError(error as Error);
        throw error;
      }
    },
    [serviceJobService, errorService]
  );

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  return {
    jobs,
    pagination,
    loading: state.isLoading,
    error: state.error,
    refetch: fetchJobs,
    updateJobStatus,
    createJob,
  };
}

/**
 * Hook for managing service advisors
 */
export function useServiceAdvisors() {
  const [advisors, setAdvisors] = useState<ServiceAdvisor[]>([]);
  const [state, setState] = useState<LoadingState>({
    isLoading: false,
    error: null,
  });

  const serviceAdvisorService = getServiceAdvisorService();
  const errorService = getErrorService();

  const fetchAdvisors = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      const response = await serviceAdvisorService.getAdvisors();
      if (!response.success) {
        throw new Error(
          response.errors?.join(", ") || "Failed to fetch service advisors"
        );
      }

      setAdvisors(response.data);
      setState((prev) => ({ ...prev, isLoading: false }));
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch service advisors";
      setState((prev) => ({ ...prev, error: errorMessage, isLoading: false }));
      errorService.handleError(error as Error);
    }
  }, [serviceAdvisorService, errorService]);

  const getAdvisorStats = useCallback(
    async (advisorId: number): Promise<AdvisorStats | null> => {
      try {
        const response = await serviceAdvisorService.getAdvisorStats(advisorId);
        if (!response.success) {
          throw new Error(
            response.errors?.join(", ") || "Failed to fetch advisor stats"
          );
        }

        return response.data;
      } catch (error) {
        errorService.handleError(error as Error);
        return null;
      }
    },
    [serviceAdvisorService, errorService]
  );

  useEffect(() => {
    fetchAdvisors();
  }, [fetchAdvisors]);

  return {
    advisors,
    loading: state.isLoading,
    error: state.error,
    refetch: fetchAdvisors,
    getAdvisorStats,
  };
}

/**
 * Hook for managing alerts
 */
export function useAlerts(filters?: AlertFilters) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [state, setState] = useState<LoadingState>({
    isLoading: false,
    error: null,
  });

  const alertService = getAlertService();
  const errorService = getErrorService();

  // Memoize filters to prevent unnecessary re-renders
  const memoizedFilters = useMemo(
    () => filters,
    [filters?.type?.join(","), filters?.priority?.join(","), filters?.isRead]
  );

  const fetchAlerts = useCallback(
    async (newFilters?: AlertFilters) => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        const response = await alertService.getAlerts(
          newFilters || memoizedFilters
        );
        if (!response.success) {
          throw new Error(
            response.errors?.join(", ") || "Failed to fetch alerts"
          );
        }

        setAlerts(response.data);
        setPagination(response.pagination);
        setState((prev) => ({ ...prev, isLoading: false }));
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Failed to fetch alerts";
        setState((prev) => ({
          ...prev,
          error: errorMessage,
          isLoading: false,
        }));
        errorService.handleError(error as Error);
      }
    },
    [alertService, errorService, memoizedFilters]
  );

  const markAsRead = useCallback(
    async (alertId: string) => {
      try {
        const response = await alertService.markAsRead(alertId);
        if (!response.success) {
          throw new Error(
            response.errors?.join(", ") || "Failed to mark alert as read"
          );
        }

        // Update the alert in the local state
        setAlerts((prev) =>
          prev.map((alert) =>
            alert.id === alertId ? { ...alert, isRead: true } : alert
          )
        );
      } catch (error) {
        errorService.handleError(error as Error);
        throw error;
      }
    },
    [alertService, errorService]
  );

  const dismissAlert = useCallback(
    async (alertId: string) => {
      try {
        const response = await alertService.dismissAlert(alertId);
        if (!response.success) {
          throw new Error(
            response.errors?.join(", ") || "Failed to dismiss alert"
          );
        }

        // Remove the alert from the local state
        setAlerts((prev) => prev.filter((alert) => alert.id !== alertId));
        setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
      } catch (error) {
        errorService.handleError(error as Error);
        throw error;
      }
    },
    [alertService, errorService]
  );

  const createAlert = useCallback(
    async (alert: Omit<Alert, "id" | "timestamp" | "isRead">) => {
      try {
        const response = await alertService.createAlert(alert);
        if (!response.success) {
          throw new Error(
            response.errors?.join(", ") || "Failed to create alert"
          );
        }

        // Add the new alert to the local state
        setAlerts((prev) => [response.data, ...prev]);
        setPagination((prev) => ({ ...prev, total: prev.total + 1 }));

        return response.data;
      } catch (error) {
        errorService.handleError(error as Error);
        throw error;
      }
    },
    [alertService, errorService]
  );

  const getUnreadCount = useCallback((): number => {
    return alerts.filter((alert) => !alert.isRead).length;
  }, [alerts]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  return {
    alerts,
    pagination,
    loading: state.isLoading,
    error: state.error,
    refetch: fetchAlerts,
    markAsRead,
    dismissAlert,
    createAlert,
    unreadCount: getUnreadCount(),
  };
}

/**
 * NEW: Hook for managing Service Dashboard data
 */
export function useServiceDashboard(initialFilters?: ServiceDashboardFilters) {
  const [dashboardData, setDashboardData] =
    useState<ServiceDashboardData | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<BranchName | "ALL">(
    initialFilters?.branch || "ALL"
  );
  const [selectedPeriod, setSelectedPeriod] = useState<
    "daily" | "weekly" | "monthly"
  >(initialFilters?.period || "daily");
  const [state, setState] = useState<LoadingState>({
    isLoading: false,
    error: null,
  });

  const serviceDashboardService = getServiceDashboardService();
  const errorService = getErrorService();

  // Create stable references for the services
  const stableServiceDashboardService = useMemo(
    () => serviceDashboardService,
    []
  );
  const stableErrorService = useMemo(() => errorService, []);

  const fetchDashboardData = useCallback(
    async (filters?: ServiceDashboardFilters) => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        const filterToUse = filters || {
          branch: selectedBranch,
          period: selectedPeriod,
          ...initialFilters,
        };

        const response = await stableServiceDashboardService.getDashboardData(
          filterToUse
        );

        if (!response.success) {
          throw new Error(
            response.errors?.join(", ") || "Failed to fetch dashboard data"
          );
        }

        setDashboardData(response.data);
        // Only update state if the response data differs from current state
        if (response.data.selectedBranch !== selectedBranch) {
          setSelectedBranch(response.data.selectedBranch);
        }
        if (response.data.selectedPeriod !== selectedPeriod) {
          setSelectedPeriod(response.data.selectedPeriod);
        }
        setState((prev) => ({ ...prev, isLoading: false }));
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to fetch dashboard data";
        setState((prev) => ({
          ...prev,
          error: errorMessage,
          isLoading: false,
        }));
        stableErrorService.handleError(error as Error);
      }
    },
    [
      stableServiceDashboardService,
      stableErrorService,
      selectedBranch,
      selectedPeriod,
      initialFilters,
    ]
  );

  const setBranch = useCallback(
    async (branch: BranchName | "ALL") => {
      setSelectedBranch(branch);
      await fetchDashboardData({
        branch,
        period: selectedPeriod,
        ...initialFilters,
      });
    },
    [fetchDashboardData, selectedPeriod, initialFilters]
  );

  const setPeriod = useCallback(
    async (period: "daily" | "weekly" | "monthly") => {
      setSelectedPeriod(period);
      await fetchDashboardData({
        branch: selectedBranch,
        period,
        ...initialFilters,
      });
    },
    [fetchDashboardData, selectedBranch, initialFilters]
  );

  const refreshData = useCallback(async () => {
    await fetchDashboardData({
      branch: selectedBranch,
      period: selectedPeriod,
      refreshTimestamp: new Date(),
      ...initialFilters,
    });
  }, [fetchDashboardData, selectedBranch, selectedPeriod, initialFilters]);

  const getBranchMetrics = useCallback(
    async (branch: BranchName) => {
      try {
        const response = await stableServiceDashboardService.getBranchMetrics(
          branch
        );
        if (!response.success) {
          throw new Error(
            response.errors?.join(", ") || "Failed to fetch branch metrics"
          );
        }
        return response.data;
      } catch (error) {
        stableErrorService.handleError(error as Error);
        return null;
      }
    },
    [stableServiceDashboardService, stableErrorService]
  );

  // Use a ref to track if initial fetch has happened to prevent multiple calls
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    if (!hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchDashboardData();
    }
  }, []); // Empty dependency array to run only once

  return {
    dashboardData,
    selectedBranch,
    selectedPeriod,
    loading: state.isLoading,
    error: state.error,
    setBranch,
    setPeriod,
    refreshData,
    getBranchMetrics,
    refetch: fetchDashboardData,
  };
}

/**
 * Hook for managing specific department data
 */
export function useDepartmentData(
  department: "mechanical" | "bodyshop" | "spares",
  branch?: BranchName | "ALL"
) {
  const [departmentData, setDepartmentData] = useState<
    MechanicalServiceMetrics | BodyshopMetrics | SparesMetrics | null
  >(null);
  const [state, setState] = useState<LoadingState>({
    isLoading: false,
    error: null,
  });

  const serviceDashboardService = getServiceDashboardService();
  const errorService = getErrorService();

  const fetchDepartmentData = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      let response;
      switch (department) {
        case "mechanical":
          response = await serviceDashboardService.getMechanicalServiceData(
            branch
          );
          break;
        case "bodyshop":
          response = await serviceDashboardService.getBodyshopData(branch);
          break;
        case "spares":
          response = await serviceDashboardService.getSparesData(branch);
          break;
      }

      if (!response.success) {
        throw new Error(
          response.errors?.join(", ") || `Failed to fetch ${department} data`
        );
      }

      setDepartmentData(response.data);
      setState((prev) => ({ ...prev, isLoading: false }));
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : `Failed to fetch ${department} data`;
      setState((prev) => ({
        ...prev,
        error: errorMessage,
        isLoading: false,
      }));
      errorService.handleError(error as Error);
    }
  }, [serviceDashboardService, errorService, department, branch]);

  useEffect(() => {
    fetchDepartmentData();
  }, [fetchDepartmentData]);

  return {
    departmentData,
    loading: state.isLoading,
    error: state.error,
    refetch: fetchDepartmentData,
  };
}

/**
 * Hook for managing Service Dashboard alerts
 */
export function useServiceAlerts(branch?: BranchName, department?: string) {
  const [alerts, setAlerts] = useState<ServiceAlert[]>([]);
  const [state, setState] = useState<LoadingState>({
    isLoading: false,
    error: null,
  });

  const serviceDashboardService = getServiceDashboardService();
  const errorService = getErrorService();

  const fetchAlerts = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      const response = await serviceDashboardService.getServiceAlerts(
        branch,
        department
      );
      if (!response.success) {
        throw new Error(
          response.errors?.join(", ") || "Failed to fetch service alerts"
        );
      }

      setAlerts(response.data);
      setState((prev) => ({ ...prev, isLoading: false }));
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch service alerts";
      setState((prev) => ({
        ...prev,
        error: errorMessage,
        isLoading: false,
      }));
      errorService.handleError(error as Error);
    }
  }, [serviceDashboardService, errorService, branch, department]);

  const getUnreadCount = useCallback((): number => {
    return alerts.filter((alert) => !alert.isRead).length;
  }, [alerts]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  return {
    alerts,
    loading: state.isLoading,
    error: state.error,
    refetch: fetchAlerts,
    unreadCount: getUnreadCount(),
  };
}
