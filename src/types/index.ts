export type Platform = "facebook" | "instagram" | "linkedin" | "threads";
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}
export interface Tokens {
  accessToken: string;
  refreshToken: string;
}
export interface User {
  id: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
  isStaff: boolean;
  isAdmin?: boolean;
}
export interface AuthSession {
  user: User;
  tokens: Tokens;
}
export interface SocialAccount {
  id: string;
  platform: Platform;
  displayName: string;
  status: string;
}
export interface Post {
  id: string;
  title?: string | null;
  content: string;
  status: string;
  scheduledAt?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  socialAccountIds: string[];
  updatedAt?: string;
  timezone?: string;
  visibility?: string;
  lastError?: string | null;
  lastReconciledAt?: string | null;
  mediaUrls?: string[];
  platformTargets?: unknown[];
}
export interface PostComment {
  id: string;
  parentId?: string | null;
  author: string;
  content: string;
  createdAt: string;
  isOwn: boolean;
  isDeleted?: boolean;
  hidden?: boolean;
  liked?: boolean;
  platform?: Platform;
  canReply?: boolean;
  canDelete?: boolean;
  canHide?: boolean;
  canLike?: boolean;
}
export interface InboxItem {
  id: string;
  platform: Platform;
  author: string;
  content: string;
  status: string;
  receivedAt: string;
  profileImageUrl?: string | null;
}
export interface Message {
  id: string;
  direction: "incoming" | "outgoing";
  senderName?: string;
  content: string;
  createdAt: string;
  referencedMessage?: { senderName: string; content: string } | null;
}
export interface InboxThreadEntry {
  id: string;
  direction: "incoming" | "outgoing";
  senderName?: string | null;
  authorName?: string | null;
  content: string;
  attachments: {
    type?: string;
    url?: string;
    imageUrl?: string;
    filename?: string;
  }[];
  deliveryStatus?: string | null;
  readAt?: string | null;
  isEdited: boolean;
  isDeleted: boolean;
  hidden?: boolean;
  liked?: boolean;
  createdAt: string;
  referencedMessage?: {
    id: string;
    senderName: string;
    content: string;
    isDeleted: boolean;
  } | null;
}
export interface InboxThreadPage {
  kind: "dm" | "comment";
  items: InboxThreadEntry[];
  page: number;
  pages: number;
  total: number;
  post?: { content: string; picture: string | null; permalink: string | null };
}
export interface ContentIdea {
  id: string;
  title: string;
  concept: string;
  caption: string;
  creativeDirection: string;
  callToAction: string;
  format: string;
  platform: Platform;
  scheduledAt: string;
  status: "suggested" | "approved" | "rejected";
}
export interface Campaign {
  id: string;
  name: string;
  objective: string;
  status: string;
  startDate: string;
  endDate: string;
  socialAccountIds: string[];
  postsPerWeek: number;
  formats: string[];
  plans: { id: string; strategy: string; ideas: ContentIdea[] }[];
}
export interface Automation {
  id: string;
  socialAccountId: string;
  keyword: string;
  dmTemplate: string;
  enabled: boolean;
}
export interface BrandProfile {
  brandName: string;
  industry: string;
  description: string;
  targetAudience: string;
  voice: string;
  contentPillars: string[];
  preferredCtas: string[];
  prohibitedTerms: string[];
  websiteUrl?: string;
}
export interface AdminOverview {
  users: number;
  staff: number;
  verifiedUsers: number;
  newUsers: number;
  socialAccounts: number;
  accountsByPlatform: Record<string, number>;
  scheduledPosts: number;
  inboxItems: number;
  unreadInboxItems: number;
  automationRules: number;
  range: { key: string; days: number; from: string; to: string };
  content: {
    publishedPosts: number;
    failedPosts: number;
    scheduledPosts: number;
  };
  integrations: {
    connectedAccounts: number;
    disconnectedAccounts: number;
    accountsByPlatform: Record<string, number>;
  };
  system: {
    activeAlerts: number;
    deadJobs: number;
    deadWebhooks: number;
    workerHeartbeatAt: string | null;
    workerHealthy: boolean;
  };
}
export interface AdminAlert {
  id: string;
  type: string;
  severity: "info" | "warning" | "error" | "critical";
  title: string;
  summary: string;
  status: "open" | "acknowledged" | "resolved";
  occurrenceCount: number;
  firstSeenAt: string;
  lastSeenAt: string;
  resolutionNote: string | null;
}
export interface AdminAnalytics {
  postsByStatus: { label: string; value: number }[];
  accountsByPlatform: { label: string; value: number }[];
  inboxByType: { label: string; value: number }[];
  recentSnapshots: {
    platform: string;
    date: string;
    metrics: Record<string, unknown>;
  }[];
}
export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  isStaff: boolean;
  isAdmin: boolean;
  emailVerified: boolean;
  status: "active" | "suspended" | "disabled";
  suspendedUntil: string | null;
  statusReason?: string | null;
  createdAt: string;
  socialAccounts?: {
    id: string;
    platform: Platform;
    displayName: string;
    status: string;
    connectedAt: string;
  }[];
  _count: {
    socialAccounts?: number;
    scheduledPosts: number;
    inboxItems?: number;
    automationRules?: number;
  };
}
export interface SystemLog {
  id: string;
  appName: string;
  action: string;
  severity: "debug" | "info" | "warning" | "error" | "critical";
  description: string;
  statusCode: number;
  userId: string | null;
  userEmail: string | null;
  ipAddress: string | null;
  path: string | null;
  method: string | null;
  extraData: Record<string, unknown>;
  createdAt: string;
}
export interface AdminLogStats {
  periodDays: number;
  total: number;
  errorRate: number;
  clientErrors: number;
  serverErrors: number;
  bySeverity: Record<string, number>;
  byApp: Record<string, number>;
  daily: { date: string; count: number }[];
}
export interface AdminPermission {
  id: string;
  key: string;
  name: string;
  description: string;
  category: string;
  riskLevel: "read" | "operational" | "sensitive" | "critical";
  isActive: boolean;
}
export interface AdminRole {
  id: string;
  key: string;
  name: string;
  description: string;
  type: "workspace" | "administrative" | "custom";
  isSystem: boolean;
  isEditable: boolean;
  isDeletable: boolean;
  copiedFromId: string | null;
  permissions: { permission: AdminPermission }[];
  _count: { assignments: number };
}
export interface AdminRoleAssignment {
  id: string;
  roleId: string;
  assignedAt: string;
  expiresAt: string | null;
  role: AdminRole;
}
export interface AdminIdentity {
  user: { id: string; email: string; displayName: string };
  isSystemAdmin: boolean;
  roles: {
    assignmentId: string;
    id: string;
    key: string;
    name: string;
    expiresAt: string | null;
  }[];
  permissions: string[];
}

export interface AnalyticsReport {
  range: {
    fromDate: string;
    toDate: string;
    previousFromDate: string;
    previousToDate: string;
  };
  summary: Record<string, number>;
  comparison: Record<string, number | null>;
  dailyData: {
    date: string;
    postCount: number;
    platforms: Record<string, number>;
    metrics: Record<string, number>;
  }[];
  platformBreakdown: Record<string, string | number>[];
  topPosts: {
    postId: string;
    content: string;
    publishedAt?: string;
    platform?: string;
    platformPostUrl?: string;
    thumbnailUrl?: string;
    analytics: Record<string, number>;
  }[];
  pagination: { page: number; pages: number; total: number; limit: number };
}
