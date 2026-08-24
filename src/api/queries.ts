import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiClient } from "./client";
import { ENDPOINTS } from "./endpoints";
import type {
  AnalyticsReport,
  ApiResponse,
  Automation,
  BrandProfile,
  Campaign,
  ContentIdea,
  InboxItem,
  InboxThreadPage,
  Post,
  PostComment,
  SocialAccount,
} from "@/types";
export const useAccounts = () =>
  useQuery({
    queryKey: ["accounts"],
    queryFn: async () =>
      (await apiClient.get<ApiResponse<SocialAccount[]>>(ENDPOINTS.accounts))
        .data.data ?? [],
  });
export const usePosts = (
  filters: { search?: string; status?: string; platform?: string } = {},
) =>
  useInfiniteQuery({
    queryKey: ["posts", filters],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const query = new URLSearchParams({
        page: String(pageParam),
        ...(filters.search ? { search: filters.search } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.platform ? { platform: filters.platform } : {}),
      });
      return (
        await apiClient.get<
          ApiResponse<{
            posts: Post[];
            page: number;
            pages: number;
            total: number;
          }>
        >(`${ENDPOINTS.posts}?${query}`)
      ).data.data!;
    },
    getNextPageParam: (page) =>
      page.page < page.pages ? page.page + 1 : undefined,
  });
export const usePost = (id?: string) =>
  useQuery({
    queryKey: ["posts", "detail", id],
    enabled: Boolean(id),
    queryFn: async () =>
      (await apiClient.get<ApiResponse<Post>>(`${ENDPOINTS.posts}/${id}`)).data
        .data!,
  });
export const usePostComments = (id?: string) =>
  useQuery({
    queryKey: ["posts", "comments", id],
    enabled: Boolean(id),
    queryFn: async () =>
      (
        await apiClient.get<ApiResponse<PostComment[]>>(
          `${ENDPOINTS.posts}/${id}/comments`,
        )
      ).data.data ?? [],
  });
export function useAddPostComment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      content,
      commentId,
    }: {
      id: string;
      content: string;
      commentId?: string;
    }) =>
      (
        await apiClient.post<ApiResponse<PostComment[]>>(
          `${ENDPOINTS.posts}/${id}/comments`,
          { content, commentId },
        )
      ).data.data ?? [],
    onSuccess: (_d, v) =>
      client.invalidateQueries({ queryKey: ["posts", "comments", v.id] }),
  });
}
export function usePostCommentAction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      commentId,
      action,
    }: {
      id: string;
      commentId: string;
      action: "hide" | "unhide" | "like" | "unlike" | "delete";
    }) =>
      apiClient.post(`${ENDPOINTS.posts}/${id}/comments/${commentId}/action`, {
        action,
      }),
    onSuccess: (_d, v) =>
      client.invalidateQueries({ queryKey: ["posts", "comments", v.id] }),
  });
}
export const useInbox = (
  filters: { search?: string; status?: string; platform?: string } = {},
) =>
  useInfiniteQuery({
    queryKey: ["inbox", filters],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const query = new URLSearchParams({
        type: "dm",
        page: String(pageParam),
        ...(filters.search ? { search: filters.search } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.platform ? { platform: filters.platform } : {}),
      });
      return (
        await apiClient.get<
          ApiResponse<{
            items: InboxItem[];
            page: number;
            pages: number;
            total: number;
          }>
        >(`${ENDPOINTS.inbox}?${query}`)
      ).data.data!;
    },
    getNextPageParam: (page) =>
      page.page < page.pages ? page.page + 1 : undefined,
  });
export const useInboxItem = (id?: string) =>
  useQuery({
    queryKey: ["inbox", "detail", id],
    enabled: Boolean(id),
    queryFn: async () =>
      (await apiClient.get<ApiResponse<InboxItem>>(`${ENDPOINTS.inbox}/${id}`))
        .data.data!,
  });
export const useThread = (id?: string) =>
  useInfiniteQuery({
    queryKey: ["inbox", "thread", id],
    enabled: Boolean(id),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      (
        await apiClient.get<ApiResponse<InboxThreadPage>>(
          `${ENDPOINTS.inbox}/${id}/thread?page=${pageParam}`,
        )
      ).data.data!,
    getNextPageParam: (page) =>
      page.page < page.pages ? page.page + 1 : undefined,
  });
export function useReply() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      message,
      replyToMessageId,
    }: {
      id: string;
      message: string;
      replyToMessageId?: string;
    }) =>
      apiClient.post(`${ENDPOINTS.inbox}/${id}/reply`, {
        message,
        replyToMessageId,
      }),
    onSuccess: (_d, v) => {
      client.invalidateQueries({ queryKey: ["inbox"] });
      client.invalidateQueries({ queryKey: ["inbox", "thread", v.id] });
    },
  });
}
export const useCampaigns = () =>
  useQuery({
    queryKey: ["campaigns"],
    queryFn: async () =>
      (await apiClient.get<ApiResponse<Campaign[]>>(ENDPOINTS.campaigns)).data
        .data ?? [],
  });
export function useCreateCampaign() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (data: Record<string, unknown>) =>
      (await apiClient.post<ApiResponse<Campaign>>(ENDPOINTS.campaigns, data))
        .data.data!,
    onSuccess: () => client.invalidateQueries({ queryKey: ["campaigns"] }),
  });
}
export function useGeneratePlan() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      apiClient.post(
        ENDPOINTS.generateCampaign.replace(":id", id),
        {},
        { timeout: 90_000 },
      ),
    onSuccess: () => client.invalidateQueries({ queryKey: ["campaigns"] }),
  });
}
export function useUpdateIdea() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...data
    }: Partial<ContentIdea> & { id: string }) =>
      apiClient.patch(ENDPOINTS.idea.replace(":id", id), data),
    onSuccess: () => client.invalidateQueries({ queryKey: ["campaigns"] }),
  });
}
export const useAutomations = () =>
  useQuery({
    queryKey: ["automations"],
    queryFn: async () =>
      (await apiClient.get<ApiResponse<Automation[]>>(ENDPOINTS.automations))
        .data.data ?? [],
  });
export function useCreateAutomation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (
      data: Pick<Automation, "socialAccountId" | "keyword" | "dmTemplate">,
    ) => apiClient.post(ENDPOINTS.automations, data),
    onSuccess: () => client.invalidateQueries({ queryKey: ["automations"] }),
  });
}
export function useToggleAutomation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, enabled }: Pick<Automation, "id" | "enabled">) =>
      apiClient.patch(`${ENDPOINTS.automations}/${id}`, { enabled }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["automations"] }),
  });
}
export function useCreatePost() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (data: Record<string, unknown>) =>
      apiClient.post(ENDPOINTS.posts, data),
    onSuccess: () => client.invalidateQueries({ queryKey: ["posts"] }),
  });
}
export function useCancelPost() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`${ENDPOINTS.posts}/${id}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ["posts"] }),
  });
}
export function useRetryPost() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiClient.post(`${ENDPOINTS.posts}/${id}/retry`),
    onSuccess: () => client.invalidateQueries({ queryKey: ["posts"] }),
  });
}
export const useBrandProfile = () =>
  useQuery({
    queryKey: ["brand-profile"],
    queryFn: async () =>
      (await apiClient.get<ApiResponse<BrandProfile | null>>(ENDPOINTS.brand))
        .data.data ?? null,
  });
export function useSaveBrandProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (data: BrandProfile) =>
      apiClient.put(ENDPOINTS.brand, data),
    onSuccess: () => client.invalidateQueries({ queryKey: ["brand-profile"] }),
  });
}
export const useAnalytics = (filters: {
  socialAccountId?: string;
  fromDate: string;
  toDate: string;
  attribution?: "publish" | "received";
  page?: number;
}) =>
  useQuery({
    queryKey: ["analytics", filters],
    staleTime: 60_000,
    queryFn: async () => {
      const query = new URLSearchParams(
        Object.entries(filters)
          .filter(([, value]) => value !== undefined)
          .map(([key, value]) => [key, String(value)]),
      ).toString();
      return (
        await apiClient.get<ApiResponse<AnalyticsReport>>(
          `${ENDPOINTS.analytics}?${query}`,
        )
      ).data.data;
    },
  });
