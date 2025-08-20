import {
  IStorageService,
  IAuthenticationService,
  IValidationService,
  IErrorService,
  IConfigService,
  LoginCredentials,
  AuthResult,
  ValidationSchema,
  ValidationRule,
  ValidationResult,
  ValidationError,
  AppError,
  AppConfig,
} from "./interfaces";
import { User, UserRole, ApiResponse } from "@/lib/types";

// Local Storage Service Implementation
export class LocalStorageService implements IStorageService {
  getItem<T>(key: string): T | null {
    if (typeof window === "undefined") return null;

    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error retrieving item from localStorage: ${key}`, error);
      return null;
    }
  }

  setItem<T>(key: string, value: T): void {
    if (typeof window === "undefined") return;

    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error storing item in localStorage: ${key}`, error);
    }
  }

  removeItem(key: string): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(key);
  }

  clear(): void {
    if (typeof window === "undefined") return;
    localStorage.clear();
  }
}

// Mock Authentication Service Implementation
export class MockAuthenticationService implements IAuthenticationService {
  private readonly mockUsers: User[] = [
    {
      id: "1",
      email: "admin@admin.com",
      name: "Admin User",
      role: "admin",
      permissions: [{ resource: "*", actions: ["*"] }],
    },
    {
      id: "2",
      email: "service@service.com",
      name: "Service Manager",
      role: "service",
      permissions: [
        { resource: "service", actions: ["read", "write"] },
        { resource: "dashboard", actions: ["read"] },
      ],
    },
  ];

  constructor(
    private storageService: IStorageService,
    private configService: IConfigService
  ) {}

  async login(credentials: LoginCredentials): Promise<ApiResponse<AuthResult>> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const user = this.mockUsers.find(
      (u) => u.email === credentials.email && credentials.password === u.role // Mock: password = role
    );

    if (!user) {
      return {
        success: false,
        data: {} as AuthResult,
        errors: ["Invalid credentials"],
      };
    }

    const token = this.generateMockToken(user);
    const refreshToken = this.generateMockRefreshToken(user);

    const authResult: AuthResult = {
      user,
      token,
      refreshToken,
      expiresIn: 3600, // 1 hour
    };

    // Store authentication data
    this.storageService.setItem(this.configService.get("auth.userKey"), user);
    this.storageService.setItem(this.configService.get("auth.tokenKey"), token);

    return {
      success: true,
      data: authResult,
    };
  }

  async logout(): Promise<void> {
    this.storageService.removeItem(this.configService.get("auth.userKey"));
    this.storageService.removeItem(this.configService.get("auth.tokenKey"));
    this.storageService.removeItem(
      this.configService.get("auth.refreshTokenKey")
    );

    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  }

  async getCurrentUser(): Promise<User | null> {
    return this.storageService.getItem<User>(
      this.configService.get("auth.userKey")
    );
  }

  // Synchronous version for mock
  getCurrentUserSync(): User | null {
    return this.storageService.getItem<User>(
      this.configService.get("auth.userKey")
    );
  }

  async refreshToken(): Promise<string | null> {
    const user = await this.getCurrentUser();
    if (!user) return null;

    const newToken = this.generateMockToken(user);
    this.storageService.setItem(
      this.configService.get("auth.tokenKey"),
      newToken
    );
    return newToken;
  }

  isAuthenticated(): boolean {
    const user = this.storageService.getItem<User>(
      this.configService.get("auth.userKey")
    );
    return !!user;
  }

  hasPermission(resource: string, action: string): boolean {
    const user = this.storageService.getItem<User>(
      this.configService.get("auth.userKey")
    );
    if (!user) return false;

    return user.permissions.some(
      (permission) =>
        (permission.resource === "*" || permission.resource === resource) &&
        (permission.actions.includes("*") ||
          permission.actions.includes(action))
    );
  }

  hasRole(role: UserRole): boolean {
    const user = this.storageService.getItem<User>(
      this.configService.get("auth.userKey")
    );
    return user?.role === role || user?.role === "admin";
  }

  private generateMockToken(user: User): string {
    return btoa(
      JSON.stringify({ id: user.id, role: user.role, timestamp: Date.now() })
    );
  }

  private generateMockRefreshToken(user: User): string {
    return btoa(
      JSON.stringify({ id: user.id, type: "refresh", timestamp: Date.now() })
    );
  }
}

// Validation Service Implementation
export class ValidationService implements IValidationService {
  validate<T>(data: T, schema: ValidationSchema): ValidationResult {
    const errors: ValidationError[] = [];

    Object.entries(schema).forEach(([field, rules]) => {
      const value = (data as any)[field];
      const fieldValidation = this.validateField(value, rules);

      if (!fieldValidation.isValid) {
        errors.push(
          ...fieldValidation.errors.map((error) => ({
            ...error,
            field,
          }))
        );
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  validateField(value: any, rules: ValidationRule[]): ValidationResult {
    const errors: ValidationError[] = [];

    for (const rule of rules) {
      let isValid = true;

      switch (rule.type) {
        case "required":
          isValid = value !== null && value !== undefined && value !== "";
          break;
        case "email":
          isValid = !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
          break;
        case "minLength":
          isValid = !value || value.length >= rule.value;
          break;
        case "maxLength":
          isValid = !value || value.length <= rule.value;
          break;
        case "pattern":
          isValid = !value || rule.value.test(value);
          break;
        case "custom":
          isValid = !rule.validator || rule.validator(value);
          break;
      }

      if (!isValid) {
        errors.push({
          field: "",
          message: rule.message,
        });
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

// Error Service Implementation
export class ErrorService implements IErrorService {
  logError(error: Error, context?: Record<string, any>): void {
    console.error("Application Error:", {
      name: error.name,
      message: error.message,
      stack: error.stack,
      context,
    });

    // In production, send to logging service
    // await loggingService.log({ error, context });
  }

  handleError(error: Error): void {
    this.logError(error);

    if (error instanceof AppError && error.isOperational) {
      // Handle operational errors gracefully
      this.showUserFriendlyError(error.message);
    } else {
      // Handle programming errors
      this.showUserFriendlyError(
        "An unexpected error occurred. Please try again."
      );
    }
  }

  createError(
    message: string,
    code: string = "UNKNOWN_ERROR",
    context: Record<string, any> = {}
  ): AppError {
    return new AppError(message, code, context);
  }

  private showUserFriendlyError(message: string): void {
    // In production, show toast or modal
    console.error(message);
  }
}

// Configuration Service Implementation
export class ConfigService implements IConfigService {
  private config: AppConfig = {
    api: {
      baseUrl: process.env.NEXT_PUBLIC_API_URL || "/api",
      timeout: 10000,
    },
    auth: {
      tokenKey: "auth_token",
      refreshTokenKey: "refresh_token",
      userKey: "user",
    },
    ui: {
      theme: "light",
      sidebarState: "expanded",
    },
    features: {
      enableAdvancedAnalytics: true,
      enableNotifications: false,
    },
  };

  get<T>(key: string, defaultValue?: T): T {
    const keys = key.split(".");
    let value: any = this.config;

    for (const k of keys) {
      value = value?.[k];
    }

    return value !== undefined ? value : (defaultValue as T);
  }

  set<T>(key: string, value: T): void {
    const keys = key.split(".");
    let current: any = this.config;

    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (!(k in current)) {
        current[k] = {};
      }
      current = current[k];
    }

    current[keys[keys.length - 1]] = value;
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }
}
