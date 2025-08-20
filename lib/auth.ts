import { getAuthService, getErrorService } from "@/lib/services/container";
import { User, UserRole } from "@/lib/types";
import { AppError } from "@/lib/services/interfaces";

/**
 * Get the currently authenticated user (synchronous for mock)
 * @returns The current user or null if not authenticated
 */
export function getCurrentUser(): User | null {
  try {
    const authService = getAuthService();
    return authService.getCurrentUserSync(); // Use sync method for mock
  } catch (error) {
    const errorService = getErrorService();
    errorService.handleError(error as Error);
    return null;
  }
}

/**
 * Get the currently authenticated user (async version for API compatibility)
 * @returns The current user or null if not authenticated
 */
export async function getCurrentUserAsync(): Promise<User | null> {
  try {
    const authService = getAuthService();
    return await authService.getCurrentUser();
  } catch (error) {
    const errorService = getErrorService();
    errorService.handleError(error as Error);
    return null;
  }
}

/**
 * Logout the current user
 */
export async function logout(): Promise<void> {
  try {
    const authService = getAuthService();
    await authService.logout();
  } catch (error) {
    const errorService = getErrorService();
    errorService.handleError(error as Error);
    throw error;
  }
}

/**
 * Check if user is authenticated
 * @returns True if user is authenticated
 */
export function isAuthenticated(): boolean {
  try {
    const authService = getAuthService();
    return authService.isAuthenticated();
  } catch (error) {
    const errorService = getErrorService();
    errorService.handleError(error as Error);
    return false;
  }
}

/**
 * Check if user has a specific role
 * @param role The role to check
 * @returns True if user has the role
 */
export function hasRole(role: UserRole): boolean {
  try {
    const authService = getAuthService();
    return authService.hasRole(role);
  } catch (error) {
    const errorService = getErrorService();
    errorService.handleError(error as Error);
    return false;
  }
}

/**
 * Check if user has permission for a resource and action
 * @param resource The resource to check
 * @param action The action to check
 * @returns True if user has permission
 */
export function hasPermission(resource: string, action: string): boolean {
  try {
    const authService = getAuthService();
    return authService.hasPermission(resource, action);
  } catch (error) {
    const errorService = getErrorService();
    errorService.handleError(error as Error);
    return false;
  }
}

/**
 * Login with credentials
 * @param email User email
 * @param password User password
 * @returns Authentication result
 */
export async function login(email: string, password: string) {
  try {
    const authService = getAuthService();
    const result = await authService.login({ email, password });

    if (!result.success) {
      throw new AppError(
        result.errors?.join(", ") || "Login failed",
        "AUTH_LOGIN_FAILED"
      );
    }

    return result.data;
  } catch (error) {
    const errorService = getErrorService();
    errorService.handleError(error as Error);
    throw error;
  }
}

// Re-export types for backward compatibility
export type { User, UserRole };
