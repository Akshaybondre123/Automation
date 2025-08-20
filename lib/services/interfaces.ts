import { User, UserRole, Permission, ApiResponse } from "@/lib/types";

// Authentication Service Interface
export interface IAuthenticationService {
  login(credentials: LoginCredentials): Promise<ApiResponse<AuthResult>>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  getCurrentUserSync(): User | null; // Add synchronous method for mock
  refreshToken(): Promise<string | null>;
  isAuthenticated(): boolean;
  hasPermission(resource: string, action: string): boolean;
  hasRole(role: UserRole): boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResult {
  user: User;
  token: string;
  refreshToken: string;
  expiresIn: number;
}

// Storage Service Interface
export interface IStorageService {
  getItem<T>(key: string): T | null;
  setItem<T>(key: string, value: T): void;
  removeItem(key: string): void;
  clear(): void;
}

// Event Service Interface
export interface IEventService {
  emit<T>(event: string, data: T): void;
  on<T>(event: string, handler: (data: T) => void): () => void;
  off(event: string, handler: Function): void;
}

// Validation Service Interface
export interface IValidationService {
  validate<T>(data: T, schema: ValidationSchema): ValidationResult;
  validateField(value: any, rules: ValidationRule[]): ValidationResult;
}

export interface ValidationSchema {
  [key: string]: ValidationRule[];
}

export interface ValidationRule {
  type: "required" | "email" | "minLength" | "maxLength" | "pattern" | "custom";
  value?: any;
  message: string;
  validator?: (value: any) => boolean;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

// Error Service Interface
export interface IErrorService {
  logError(error: Error, context?: Record<string, any>): void;
  handleError(error: Error): void;
  createError(
    message: string,
    code?: string,
    context?: Record<string, any>
  ): AppError;
}

export class AppError extends Error {
  constructor(
    message: string,
    public code: string = "UNKNOWN_ERROR",
    public context: Record<string, any> = {},
    public isOperational: boolean = true
  ) {
    super(message);
    this.name = "AppError";
  }
}

// Configuration Service Interface
export interface IConfigService {
  get<T>(key: string, defaultValue?: T): T;
  set<T>(key: string, value: T): void;
  has(key: string): boolean;
}

export interface AppConfig {
  api: {
    baseUrl: string;
    timeout: number;
  };
  auth: {
    tokenKey: string;
    refreshTokenKey: string;
    userKey: string;
  };
  ui: {
    theme: "light" | "dark" | "system";
    sidebarState: "expanded" | "collapsed";
  };
  features: {
    enableAdvancedAnalytics: boolean;
    enableNotifications: boolean;
  };
}
