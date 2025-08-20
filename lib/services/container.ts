import {
  IAuthenticationService,
  IStorageService,
  IValidationService,
  IErrorService,
  IConfigService,
} from "./interfaces";
import {
  IMetricsService,
  IServiceJobService,
  IServiceAdvisorService,
  IAlertService,
  // New Service Dashboard Interface
  IServiceDashboardService,
} from "./data-interfaces";
import {
  MockAuthenticationService,
  LocalStorageService,
  ValidationService,
  ErrorService,
  ConfigService,
} from "./implementations";
import {
  MockMetricsService,
  MockServiceJobService,
  MockServiceAdvisorService,
  MockAlertService,
  // New Service Dashboard Implementation
  MockServiceDashboardService,
} from "./data-implementations";

// Service Container for Dependency Injection
export class ServiceContainer {
  private services: Map<string, any> = new Map();
  private singletons: Map<string, any> = new Map();

  // Register a service
  register<T>(key: string, factory: () => T, singleton: boolean = true): void {
    this.services.set(key, { factory, singleton });
  }

  // Resolve a service
  resolve<T>(key: string): T {
    const service = this.services.get(key);
    if (!service) {
      throw new Error(`Service ${key} not registered`);
    }

    if (service.singleton) {
      if (!this.singletons.has(key)) {
        this.singletons.set(key, service.factory());
      }
      return this.singletons.get(key);
    }

    return service.factory();
  }

  // Check if service is registered
  has(key: string): boolean {
    return this.services.has(key);
  }
}

// Service Keys
export const ServiceKeys = {
  STORAGE: "storage",
  AUTH: "auth",
  VALIDATION: "validation",
  ERROR: "error",
  CONFIG: "config",
  METRICS: "metrics",
  SERVICE_JOBS: "serviceJobs",
  SERVICE_ADVISORS: "serviceAdvisors",
  ALERTS: "alerts",
  // New Service Dashboard Key
  SERVICE_DASHBOARD: "serviceDashboard",
} as const;

// Create and configure the service container
export function createServiceContainer(): ServiceContainer {
  const container = new ServiceContainer();

  // Register core services
  container.register(ServiceKeys.CONFIG, () => new ConfigService());
  container.register(ServiceKeys.STORAGE, () => new LocalStorageService());
  container.register(ServiceKeys.ERROR, () => new ErrorService());
  container.register(ServiceKeys.VALIDATION, () => new ValidationService());

  // Register authentication service with dependencies
  container.register(ServiceKeys.AUTH, () => {
    const storage = container.resolve<IStorageService>(ServiceKeys.STORAGE);
    const config = container.resolve<IConfigService>(ServiceKeys.CONFIG);
    return new MockAuthenticationService(storage, config);
  });

  // Register data services
  container.register(ServiceKeys.METRICS, () => new MockMetricsService());
  container.register(
    ServiceKeys.SERVICE_JOBS,
    () => new MockServiceJobService()
  );
  container.register(
    ServiceKeys.SERVICE_ADVISORS,
    () => new MockServiceAdvisorService()
  );
  container.register(ServiceKeys.ALERTS, () => new MockAlertService());

  // Register new Service Dashboard service
  container.register(
    ServiceKeys.SERVICE_DASHBOARD,
    () => new MockServiceDashboardService()
  );

  return container;
}

// Global service container instance
let globalContainer: ServiceContainer | null = null;

export function getServiceContainer(): ServiceContainer {
  if (!globalContainer) {
    globalContainer = createServiceContainer();
  }
  return globalContainer;
}

// Convenience functions to get services
export function getAuthService(): IAuthenticationService {
  return getServiceContainer().resolve<IAuthenticationService>(
    ServiceKeys.AUTH
  );
}

export function getStorageService(): IStorageService {
  return getServiceContainer().resolve<IStorageService>(ServiceKeys.STORAGE);
}

export function getValidationService(): IValidationService {
  return getServiceContainer().resolve<IValidationService>(
    ServiceKeys.VALIDATION
  );
}

export function getErrorService(): IErrorService {
  return getServiceContainer().resolve<IErrorService>(ServiceKeys.ERROR);
}

export function getConfigService(): IConfigService {
  return getServiceContainer().resolve<IConfigService>(ServiceKeys.CONFIG);
}

// Data service convenience functions
export function getMetricsService(): IMetricsService {
  return getServiceContainer().resolve<IMetricsService>(ServiceKeys.METRICS);
}

export function getServiceJobService(): IServiceJobService {
  return getServiceContainer().resolve<IServiceJobService>(
    ServiceKeys.SERVICE_JOBS
  );
}

export function getServiceAdvisorService(): IServiceAdvisorService {
  return getServiceContainer().resolve<IServiceAdvisorService>(
    ServiceKeys.SERVICE_ADVISORS
  );
}

export function getAlertService(): IAlertService {
  return getServiceContainer().resolve<IAlertService>(ServiceKeys.ALERTS);
}

// New Service Dashboard convenience function
export function getServiceDashboardService(): IServiceDashboardService {
  return getServiceContainer().resolve<IServiceDashboardService>(
    ServiceKeys.SERVICE_DASHBOARD
  );
}
