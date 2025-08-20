import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { User, UserRole, LoadingState } from "@/lib/types";
import {
  getCurrentUser,
  logout,
  login,
  hasRole,
  hasPermission,
} from "@/lib/auth";
import { getErrorService } from "@/lib/services/container";

interface UseAuthReturn {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (role: UserRole) => boolean;
  hasPermission: (resource: string, action: string) => boolean;
  refetch: () => Promise<void>;
}

/**
 * Custom hook for authentication management
 */
export function useAuth(): UseAuthReturn {
  const [state, setState] = useState<LoadingState & { user: User | null }>({
    user: null,
    isLoading: true,
    error: null,
  });
  const router = useRouter();
  const errorService = getErrorService();

  const fetchUser = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      const user = await getCurrentUser();
      setState((prev) => ({ ...prev, user, isLoading: false }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch user";
      setState((prev) => ({ ...prev, error: errorMessage, isLoading: false }));
      errorService.handleError(error as Error);
    }
  }, [errorService]);

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        await login(email, password);
        await fetchUser(); // Refetch user after login
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Login failed";
        setState((prev) => ({
          ...prev,
          error: errorMessage,
          isLoading: false,
        }));
        throw error;
      }
    },
    [fetchUser]
  );

  const handleLogout = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      await logout();
      setState((prev) => ({ ...prev, user: null, isLoading: false }));
      router.push("/");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Logout failed";
      setState((prev) => ({ ...prev, error: errorMessage, isLoading: false }));
      errorService.handleError(error as Error);
    }
  }, [router, errorService]);

  const checkRole = useCallback(
    (role: UserRole): boolean => {
      return state.user ? hasRole(role) : false;
    },
    [state.user]
  );

  const checkPermission = useCallback(
    (resource: string, action: string): boolean => {
      return state.user ? hasPermission(resource, action) : false;
    },
    [state.user]
  );

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return {
    user: state.user,
    loading: state.isLoading,
    error: state.error || null,
    isAuthenticated: !!state.user,
    login: handleLogin,
    logout: handleLogout,
    hasRole: checkRole,
    hasPermission: checkPermission,
    refetch: fetchUser,
  };
}

/**
 * Hook for route protection
 */
export function useAuthGuard(allowedRoles?: UserRole[]) {
  const { user, loading, isAuthenticated, hasRole } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      router.push("/");
      return;
    }

    if (allowedRoles && allowedRoles.length > 0) {
      const hasAccess =
        allowedRoles.some((role) => hasRole(role)) || hasRole("admin");
      if (!hasAccess) {
        // Redirect to appropriate dashboard based on role
        const redirectPath =
          user?.role === "service" ? "/dashboard/service" : "/dashboard";
        router.push(redirectPath);
        return;
      }
    }
  }, [user, loading, isAuthenticated, hasRole, allowedRoles, router]);

  return {
    user,
    loading,
    isAuthenticated,
    hasAccess:
      !allowedRoles ||
      allowedRoles.some((role) => hasRole(role)) ||
      hasRole("admin"),
  };
}
