import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiClient } from "./client";
import { ENDPOINTS } from "./endpoints";
import type {
  AdminAnalytics,
  AdminIdentity,
  AdminLogStats,
  AdminOverview,
  AdminPermission,
  AdminRole,
  AdminRoleAssignment,
  AdminUser,
  ApiResponse,
  SystemLog,
  AdminAlert,
} from "@/types";

type AdminUserPage = {
  users: AdminUser[];
  total: number;
  page: number;
  pageSize: number;
  pages: number;
};
type AdminLogPage = {
  logs: SystemLog[];
  total: number;
  page: number;
  pageSize: number;
  pages: number;
};
type AdminAlertPage = {
  alerts: AdminAlert[];
  total: number;
  page: number;
  pageSize: number;
  pages: number;
};
export type AdminUserFilters = {
  search?: string;
  emailVerified?: "true" | "false";
  isStaff?: "true" | "false";
  sortBy?: "createdAt" | "email" | "displayName";
  sortOrder?: "asc" | "desc";
  status?: "active" | "suspended" | "disabled";
};
export type AdminLogFilters = {
  search?: string;
  severity?: SystemLog["severity"];
  appName?: string;
  sortBy?: "createdAt" | "severity" | "statusCode" | "appName";
  sortOrder?: "asc" | "desc";
};

const params = (values: Record<string, string | undefined>, page?: number) => {
  const query = new URLSearchParams();
  if (page) query.set("page", String(page));
  Object.entries(values).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  return query.toString();
};
export const useAdminOverview = () =>
  useQuery({
    queryKey: ["admin", "overview"],
    queryFn: async () =>
      (
        await apiClient.get<ApiResponse<AdminOverview>>(
          ENDPOINTS.admin.overview,
        )
      ).data.data!,
  });
export const useAdminAlerts = (status = "") =>
  useInfiniteQuery({
    queryKey: ["admin", "alerts", status],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      (
        await apiClient.get<ApiResponse<AdminAlertPage>>(
          `${ENDPOINTS.admin.alerts}?page=${pageParam}${status ? `&status=${status}` : ""}`,
        )
      ).data.data!,
    getNextPageParam: (page) =>
      page.page < page.pages ? page.page + 1 : undefined,
  });
export const useAdminAlertAction = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      action,
      resolutionNote,
    }: {
      id: string;
      action: "acknowledge" | "resolve" | "reopen";
      resolutionNote?: string;
    }) =>
      apiClient.patch(
        ENDPOINTS.admin.alertAction
          .replace(":id", id)
          .replace(":action", action),
        { resolutionNote },
      ),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["admin", "alerts"] });
      client.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
  });
};
export const useAdminIdentity = () =>
  useQuery({
    queryKey: ["admin", "me"],
    queryFn: async () =>
      (await apiClient.get<ApiResponse<AdminIdentity>>(ENDPOINTS.admin.me)).data
        .data!,
  });
export const useAdminPermissions = () =>
  useQuery({
    queryKey: ["admin", "permissions"],
    queryFn: async () =>
      (
        await apiClient.get<ApiResponse<AdminPermission[]>>(
          ENDPOINTS.admin.permissions,
        )
      ).data.data ?? [],
  });
export const useAdminRoles = () =>
  useQuery({
    queryKey: ["admin", "roles"],
    queryFn: async () =>
      (await apiClient.get<ApiResponse<AdminRole[]>>(ENDPOINTS.admin.roles))
        .data.data ?? [],
  });
export function useSaveAdminRole() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...data
    }: {
      id?: string;
      name: string;
      description: string;
      permissionKeys: string[];
      copiedFromId?: string;
    }) =>
      id
        ? apiClient.patch(ENDPOINTS.admin.role.replace(":id", id), data)
        : apiClient.post(ENDPOINTS.admin.roles, data),
    onSuccess: () => client.invalidateQueries({ queryKey: ["admin", "roles"] }),
  });
}
export function useDeleteAdminRole() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      apiClient.delete(ENDPOINTS.admin.role.replace(":id", id)),
    onSuccess: () => client.invalidateQueries({ queryKey: ["admin", "roles"] }),
  });
}
export const useAdminUserRoles = (userId?: string) =>
  useQuery({
    queryKey: ["admin", "users", userId, "roles"],
    enabled: Boolean(userId),
    queryFn: async () =>
      (
        await apiClient.get<ApiResponse<AdminRoleAssignment[]>>(
          ENDPOINTS.admin.userRoles.replace(":id", userId!),
        )
      ).data.data ?? [],
  });
export function useAssignAdminRole() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userId,
      roleId,
    }: {
      userId: string;
      roleId: string;
    }) =>
      apiClient.post(ENDPOINTS.admin.userRoles.replace(":id", userId), {
        roleId,
      }),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({
        queryKey: ["admin", "users", variables.userId, "roles"],
      });
      client.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });
}
export function useRevokeAdminRole() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userId,
      assignmentId,
    }: {
      userId: string;
      assignmentId: string;
    }) =>
      apiClient.delete(
        ENDPOINTS.admin.userRole
          .replace(":id", userId)
          .replace(":assignmentId", assignmentId),
        { data: { reason: "Removed from mobile administration" } },
      ),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({
        queryKey: ["admin", "users", variables.userId, "roles"],
      });
      client.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });
}
export const useAdminAnalytics = () =>
  useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: async () =>
      (
        await apiClient.get<ApiResponse<AdminAnalytics>>(
          ENDPOINTS.admin.analytics,
        )
      ).data.data!,
  });
export const useAdminUsers = (filters: AdminUserFilters = {}) =>
  useInfiniteQuery({
    queryKey: ["admin", "users", filters],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      (
        await apiClient.get<ApiResponse<AdminUserPage>>(
          `${ENDPOINTS.admin.users}?${params({ search: filters.search, emailVerified: filters.emailVerified, isStaff: filters.isStaff, status: filters.status, sort_by: filters.sortBy, sort_order: filters.sortOrder }, pageParam)}`,
        )
      ).data.data!,
    getNextPageParam: (page) =>
      page.page < page.pages ? page.page + 1 : undefined,
  });
export const useAdminUser = (id?: string) =>
  useQuery({
    queryKey: ["admin", "users", "detail", id],
    enabled: Boolean(id),
    queryFn: async () =>
      (
        await apiClient.get<ApiResponse<AdminUser>>(
          ENDPOINTS.admin.userDetail.replace(":id", id!),
        )
      ).data.data!,
  });
export const useAdminUserAction = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      action,
      ...data
    }: {
      id: string;
      action: "status" | "sessions" | "assistance";
      status?: string;
      reason?: string;
      type?: string;
    }) =>
      action === "status"
        ? apiClient.patch(ENDPOINTS.admin.userStatus.replace(":id", id), data)
        : action === "sessions"
          ? apiClient.post(
              ENDPOINTS.admin.userSessions.replace(":id", id),
              data,
            )
          : apiClient.post(
              ENDPOINTS.admin.userAssistance.replace(":id", id),
              data,
            ),
    onSuccess: (_r, v) =>
      client.invalidateQueries({
        queryKey: ["admin", "users", "detail", v.id],
      }),
  });
};
export const useAdminLogs = (filters: AdminLogFilters = {}) =>
  useInfiniteQuery({
    queryKey: ["admin", "logs", filters],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      (
        await apiClient.get<ApiResponse<AdminLogPage>>(
          `${ENDPOINTS.admin.logs}?${params({ search: filters.search, severity: filters.severity, appName: filters.appName, sort_by: filters.sortBy, sort_order: filters.sortOrder }, pageParam)}`,
        )
      ).data.data!,
    getNextPageParam: (page) =>
      page.page < page.pages ? page.page + 1 : undefined,
  });
export const useAdminLog = (id?: string) =>
  useQuery({
    queryKey: ["admin", "logs", "detail", id],
    enabled: Boolean(id),
    queryFn: async () =>
      (
        await apiClient.get<ApiResponse<SystemLog>>(
          ENDPOINTS.admin.logDetail.replace(":id", id!),
        )
      ).data.data!,
  });
export const useAdminLogStats = () =>
  useQuery({
    queryKey: ["admin", "logs", "stats", 7],
    queryFn: async () =>
      (
        await apiClient.get<ApiResponse<AdminLogStats>>(
          `${ENDPOINTS.admin.logStats}?days=7`,
        )
      ).data.data!,
  });
export const useAdminSettings = () =>
  useQuery({
    queryKey: ["admin", "settings"],
    queryFn: async () =>
      (
        await apiClient.get<ApiResponse<{ zernioMode: "live" | "sandbox" }>>(
          ENDPOINTS.admin.settings,
        )
      ).data.data!,
  });
export function useUpdateAdminSettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (zernioMode: "live" | "sandbox") =>
      apiClient.patch(ENDPOINTS.admin.settings, { zernioMode }),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: ["admin", "settings"] }),
  });
}
