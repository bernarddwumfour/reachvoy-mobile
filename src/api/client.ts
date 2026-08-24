import axios, {
  AxiosError,
  create,
  isAxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import Constants from "expo-constants";
import { ENDPOINTS, PUBLIC_URLS } from "./endpoints";
import {
  clearCachedUser,
  clearTokens,
  getTokens,
  setTokens,
} from "@/storage/session";
import type { ApiResponse, Tokens } from "@/types";
function developmentUrl() {
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return host ? `http://${host}:8005/api` : "http://localhost:8005/api";
}
export const apiClient = create({
  baseURL: process.env.EXPO_PUBLIC_API_URL ?? developmentUrl(),
  timeout: 30_000,
});
let expired: (() => void) | null = null;
export const setSessionExpiredHandler = (handler: (() => void) | null) => {
  expired = handler;
};
apiClient.interceptors.request.use(async (config) => {
  if (!PUBLIC_URLS.some((url) => config.url?.includes(url))) {
    const tokens = await getTokens();
    if (tokens?.accessToken)
      config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  }
  return config;
});
interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}
let refreshing: Promise<string> | null = null;
async function refresh() {
  const tokens = await getTokens();
  if (!tokens) throw new Error("No refresh token");
  const response = await axios.post<ApiResponse<Tokens>>(
    `${apiClient.defaults.baseURL}${ENDPOINTS.auth.refresh}`,
    { refreshToken: tokens.refreshToken },
  );
  if (!response.data.data) throw new Error("Refresh failed");
  await setTokens(response.data.data);
  return response.data.data.accessToken;
}
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetryConfig | undefined;
    if (
      error.response?.status !== 401 ||
      !request ||
      request._retry ||
      PUBLIC_URLS.some((url) => request.url?.includes(url))
    )
      return Promise.reject(error);
    request._retry = true;
    try {
      refreshing ??= refresh().finally(() => {
        refreshing = null;
      });
      request.headers.Authorization = `Bearer ${await refreshing}`;
      return apiClient(request);
    } catch (refreshError) {
      await clearTokens();
      await clearCachedUser();
      expired?.();
      return Promise.reject(refreshError);
    }
  },
);
export function apiMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    const data = error.response?.data as ApiResponse | undefined;
    return (
      data?.message ?? Object.values(data?.errors ?? {}).flat()[0] ?? fallback
    );
  }
  return error instanceof Error ? error.message : fallback;
}
