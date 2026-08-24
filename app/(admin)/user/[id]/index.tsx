import { Pressable, TextInput, View } from "react-native";

import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import Toast from "react-native-toast-message";
import {
  Bot,
  Inbox,
  KeyRound,
  Link2,
  PenSquare,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { Button } from "@/components/Button";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminMetricCard } from "@/components/admin/AdminMetricCard";
import { AdminStatusBadge } from "@/components/admin/AdminStatusBadge";
import {
  useAdminIdentity,
  useAdminRoles,
  useAdminUser,
  useAdminUserRoles,
  useAssignAdminRole,
  useRevokeAdminRole,
  useAdminUserAction,
} from "@/api/adminQueries";
import { apiMessage } from "@/api/client";
export default function AdminUserDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useAdminUser(id);
  const roles = useAdminRoles();
  const assignments = useAdminUserRoles(id);
  const identity = useAdminIdentity();
  const assign = useAssignAdminRole();
  const revoke = useRevokeAdminRole();
  const userAction = useAdminUserAction();
  const [reason, setReason] = useState("");
  const user = query.data;
  const canAssign = Boolean(
    identity.data?.isSystemAdmin ||
    identity.data?.permissions.includes("admin.roles.assign"),
  );
  const assignedIds = new Set(assignments.data?.map((item) => item.roleId));
  const canSuspend = Boolean(
    identity.data?.isSystemAdmin ||
    identity.data?.permissions.includes("admin.users.suspend"),
  );
  const canDisable = Boolean(
    identity.data?.isSystemAdmin ||
    identity.data?.permissions.includes("admin.users.disable"),
  );
  const canSessions = Boolean(
    identity.data?.isSystemAdmin ||
    identity.data?.permissions.includes("admin.users.sessions.revoke"),
  );
  const canEmail = Boolean(
    identity.data?.isSystemAdmin ||
    identity.data?.permissions.includes("admin.users.email"),
  );
  const act = (
    action: "status" | "sessions" | "assistance",
    data: Record<string, string>,
  ) =>
    userAction.mutate(
      { id, action, ...data },
      {
        onSuccess: () => {
          setReason("");
          Toast.show({
            type: "success",
            text1: "Administrative action completed",
          });
        },
        onError: (e) =>
          Toast.show({
            type: "error",
            text1: apiMessage(e, "Could not complete action"),
          }),
      },
    );
  const refresh = () =>
    void Promise.all([query.refetch(), assignments.refetch(), roles.refetch()]);
  if (!user)
    return (
      <Screen showBackButton>
        <Text variant={query.isError ? "error" : "subtitle"}>
          {query.isError ? "Could not load this user." : "Loading user…"}
        </Text>
      </Screen>
    );
  return (
    <Screen
      showBackButton
      refreshing={query.isFetching || assignments.isFetching}
      onRefresh={refresh}
    >
      <AdminHeader title={user.displayName} subtitle={user.email} />
      <Card>
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <UserRound size={20} color="#059669" />
          </View>
          <View className="flex-1">
            <View className="flex-row flex-wrap gap-2">
              <AdminStatusBadge
                label={user.emailVerified ? "Verified" : "Unverified"}
                tone={user.emailVerified ? "positive" : "warning"}
              />
              {user.isStaff ? (
                <AdminStatusBadge
                  label={user.isAdmin ? "System admin" : "Staff"}
                  tone="info"
                />
              ) : (
                <AdminStatusBadge label="User" />
              )}
              <AdminStatusBadge
                label={user.status}
                tone={user.status === "active" ? "positive" : "warning"}
              />
            </View>
            <Text variant="micro" className="mt-3">
              Joined {new Date(user.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </Card>
      {canSuspend || canSessions || canEmail ? (
        <Card className="mt-4">
          <Text variant="label">Account controls</Text>
          <TextInput
            multiline
            value={reason}
            onChangeText={setReason}
            placeholder="Administrative reason"
            className="mt-3 min-h-20 rounded-xl border border-line p-3 text-ink dark:border-line-dark dark:text-ink-dark"
          />
          <View className="mt-3 gap-2">
            {canSuspend ? (
              <Button
                label={
                  user.status === "active"
                    ? "Suspend account"
                    : "Reactivate account"
                }
                variant="secondary"
                disabled={user.status === "active" && reason.trim().length < 5}
                onPress={() =>
                  act(
                    "status",
                    user.status === "active"
                      ? { status: "suspended", reason }
                      : { status: "active", reason: "Account reactivated" },
                  )
                }
              />
            ) : null}
            {canDisable && user.status !== "disabled" ? (
              <Button
                label="Disable account"
                variant="secondary"
                disabled={reason.trim().length < 5}
                onPress={() => act("status", { status: "disabled", reason })}
              />
            ) : null}
            {canSessions ? (
              <Button
                label="Revoke all sessions"
                variant="secondary"
                onPress={() =>
                  act("sessions", {
                    reason: reason || "Administrative session revocation",
                  })
                }
              />
            ) : null}
            {canEmail && !user.emailVerified ? (
              <Button
                label="Send verification email"
                variant="secondary"
                onPress={() => act("assistance", { type: "verification" })}
              />
            ) : null}
            {canEmail ? (
              <Button
                label="Send password reset"
                variant="secondary"
                onPress={() => act("assistance", { type: "password_reset" })}
              />
            ) : null}
          </View>
          {user.statusReason ? (
            <Text variant="subtitle" className="mt-3 text-xs">
              Reason: {user.statusReason}
            </Text>
          ) : null}
        </Card>
      ) : null}
      <View className="mt-4 gap-3">
        <View className="flex-row gap-3">
          <AdminMetricCard
            label="POSTS"
            value={user._count.scheduledPosts}
            icon={PenSquare}
            color="#7c3aed"
          />
          <AdminMetricCard
            label="INBOX"
            value={user._count.inboxItems ?? 0}
            icon={Inbox}
            color="#d97706"
          />
        </View>
        <View className="flex-row gap-3">
          <AdminMetricCard
            label="ACCOUNTS"
            value={
              user.socialAccounts?.length ?? user._count.socialAccounts ?? 0
            }
            icon={Link2}
          />
          <AdminMetricCard
            label="AUTOMATIONS"
            value={user._count.automationRules ?? 0}
            icon={Bot}
            color="#db2777"
          />
        </View>
      </View>
      <Text variant="title" className="mb-3 mt-6 text-xl">
        Assigned roles
      </Text>
      <View className="gap-3">
        {assignments.data?.map((assignment) => (
          <Card key={assignment.id} className="flex-row items-center gap-3 p-4">
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <ShieldCheck size={18} color="#059669" />
            </View>
            <View className="flex-1">
              <Text variant="label">{assignment.role.name}</Text>
              <Text variant="micro" className="mt-2">
                {assignment.role.permissions.length} permissions ·{" "}
                {new Date(assignment.assignedAt).toLocaleDateString()}
              </Text>
            </View>
            {canAssign && assignment.role.key !== "user" ? (
              <Pressable
                onPress={() =>
                  revoke.mutate(
                    { userId: id, assignmentId: assignment.id },
                    {
                      onSuccess: () =>
                        Toast.show({ type: "success", text1: "Role revoked" }),
                      onError: (error) =>
                        Toast.show({
                          type: "error",
                          text1: apiMessage(error, "Could not revoke role"),
                        }),
                    },
                  )
                }
                className="h-10 w-10 items-center justify-center rounded-full bg-red-50 dark:bg-red-950"
              >
                <Trash2 size={16} color="#dc2626" />
              </Pressable>
            ) : null}
          </Card>
        ))}
      </View>
      {canAssign ? (
        <>
          <Text variant="title" className="mb-3 mt-6 text-xl">
            Assign another role
          </Text>
          <View className="gap-3">
            {roles.data
              ?.filter((role) => !assignedIds.has(role.id))
              .map((role) => (
                <Card key={role.id}>
                  <View className="flex-row items-start gap-3">
                    <KeyRound size={18} color="#059669" />
                    <View className="flex-1">
                      <Text variant="label">{role.name}</Text>
                      <Text variant="subtitle" className="mt-1 text-xs">
                        {role.description}
                      </Text>
                      <Text variant="micro" className="mt-3">
                        {role.permissions.length} permissions
                      </Text>
                    </View>
                  </View>
                  <Button
                    label="Assign role"
                    variant="secondary"
                    loading={assign.isPending}
                    onPress={() =>
                      assign.mutate(
                        { userId: id, roleId: role.id },
                        {
                          onSuccess: () =>
                            Toast.show({
                              type: "success",
                              text1: "Role assigned",
                            }),
                          onError: (error) =>
                            Toast.show({
                              type: "error",
                              text1: apiMessage(error, "Could not assign role"),
                            }),
                        },
                      )
                    }
                    className="mt-4 h-10"
                  />
                </Card>
              ))}
          </View>
        </>
      ) : null}
      <Text variant="title" className="mb-3 mt-6 text-xl">
        Connected accounts
      </Text>
      <View className="gap-3">
        {user.socialAccounts?.length ? (
          user.socialAccounts.map((account) => (
            <Card key={account.id} className="flex-row items-center gap-3 p-4">
              <View className="flex-1">
                <Text variant="label">{account.displayName}</Text>
                <Text variant="subtitle" className="mt-1 text-sm capitalize">
                  {account.platform}
                </Text>
                <Text variant="micro" className="mt-2">
                  Connected {new Date(account.connectedAt).toLocaleDateString()}
                </Text>
              </View>
              <AdminStatusBadge
                label={account.status}
                tone={account.status === "connected" ? "positive" : "warning"}
              />
            </Card>
          ))
        ) : (
          <Card>
            <Text variant="subtitle" className="text-sm">
              No connected social accounts.
            </Text>
          </Card>
        )}
      </View>
    </Screen>
  );
}
