import { useMemo, useState } from "react";

import { Modal, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import {
  Check,
  Copy,
  KeyRound,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminStatusBadge } from "@/components/admin/AdminStatusBadge";
import {
  useAdminIdentity,
  useAdminPermissions,
  useAdminRoles,
  useDeleteAdminRole,
  useSaveAdminRole,
} from "@/api/adminQueries";
import { apiMessage } from "@/api/client";
import type { AdminPermission, AdminRole } from "@/types";
type Draft = {
  id?: string;
  copiedFromId?: string;
  sourceName?: string;
  name: string;
  description: string;
  permissionKeys: string[];
};
const empty = (): Draft => ({ name: "", description: "", permissionKeys: [] });
export default function AdminRolesScreen() {
  const roles = useAdminRoles();
  const permissions = useAdminPermissions();
  const identity = useAdminIdentity();
  const save = useSaveAdminRole();
  const remove = useDeleteAdminRole();
  const [draft, setDraft] = useState<Draft | null>(null);
  const can = (key: string) =>
    Boolean(
      identity.data?.isSystemAdmin || identity.data?.permissions.includes(key),
    );
  const copy = (role: AdminRole) =>
    setDraft({
      copiedFromId: role.id,
      sourceName: role.name,
      name: `${role.name} copy`,
      description: role.description,
      permissionKeys: role.permissions.map((item) => item.permission.key),
    });
  const edit = (role: AdminRole) =>
    setDraft({
      id: role.id,
      name: role.name,
      description: role.description,
      permissionKeys: role.permissions.map((item) => item.permission.key),
    });
  return (
    <Screen
      showBackButton
      refreshing={roles.isFetching}
      onRefresh={() =>
        void Promise.all([roles.refetch(), permissions.refetch()])
      }
    >
      <AdminHeader
        title="Roles & permissions"
        subtitle="Build reusable access levels from the full permission catalogue."
      />
      {can("admin.roles.create") ? (
        <Button label="New role" onPress={() => setDraft(empty())} />
      ) : null}
      <View className="mt-5 gap-3">
        {roles.data?.map((role) => (
          <Card key={role.id}>
            <View className="flex-row items-start justify-between">
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                <KeyRound size={19} color="#059669" />
              </View>
              <AdminStatusBadge
                label={role.isSystem ? "Default" : "Custom"}
                tone={role.isSystem ? "info" : "positive"}
              />
            </View>
            <Text variant="title" className="mt-4 text-xl">
              {role.name}
            </Text>
            <Text variant="subtitle" className="mt-2 text-sm">
              {role.description}
            </Text>
            <View className="mt-4 flex-row gap-4">
              <View className="flex-row items-center gap-1">
                <KeyRound size={13} color="#64748b" />
                <Text variant="micro">
                  {role.permissions.length} permissions
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Users size={13} color="#64748b" />
                <Text variant="micro">{role._count.assignments} users</Text>
              </View>
            </View>
            <View className="mt-5 flex-row gap-2">
              <Button
                label="Copy"
                variant="secondary"
                disabled={!can("admin.roles.create")}
                onPress={() => copy(role)}
                className="h-10 flex-1"
              />
              <Button
                label="Edit"
                variant="secondary"
                disabled={!can("admin.roles.update") || !role.isEditable}
                onPress={() => edit(role)}
                className="h-10 flex-1"
              />
            </View>
            {can("admin.roles.delete") && role.isDeletable ? (
              <Pressable
                disabled={role._count.assignments > 0 || remove.isPending}
                onPress={() =>
                  remove.mutate(role.id, {
                    onSuccess: () =>
                      Toast.show({ type: "success", text1: "Role deleted" }),
                    onError: (e) =>
                      Toast.show({
                        type: "error",
                        text1: apiMessage(e, "Could not delete role"),
                      }),
                  })
                }
                className="mt-3 h-10 flex-row items-center justify-center gap-2 disabled:opacity-40"
              >
                <Trash2 size={15} color="#dc2626" />
                <Text variant="label" className="text-red-600">
                  Delete role
                </Text>
              </Pressable>
            ) : null}
          </Card>
        ))}
      </View>
      {draft ? (
        <RoleEditor
          draft={draft}
          permissions={permissions.data ?? []}
          saving={save.isPending}
          onChange={setDraft}
          onClose={() => setDraft(null)}
          onSave={() =>
            save.mutate(draft, {
              onSuccess: () => {
                Toast.show({
                  type: "success",
                  text1: draft.id ? "Role updated" : "Role created",
                });
                setDraft(null);
              },
              onError: (e) =>
                Toast.show({
                  type: "error",
                  text1: apiMessage(e, "Could not save role"),
                }),
            })
          }
        />
      ) : null}
    </Screen>
  );
}
function RoleEditor({
  draft,
  permissions,
  saving,
  onChange,
  onClose,
  onSave,
}: {
  draft: Draft;
  permissions: AdminPermission[];
  saving: boolean;
  onChange: (value: Draft) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  const [search, setSearch] = useState("");
  const grouped = useMemo(() => {
    const q = search.toLowerCase();
    return permissions
      .filter(
        (item) =>
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q),
      )
      .reduce<Record<string, AdminPermission[]>>((all, item) => {
        (all[item.category] ??= []).push(item);
        return all;
      }, {});
  }, [permissions, search]);
  const toggle = (key: string) =>
    onChange({
      ...draft,
      permissionKeys: draft.permissionKeys.includes(key)
        ? draft.permissionKeys.filter((item) => item !== key)
        : [...draft.permissionKeys, key],
    });
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-canvas dark:bg-canvas-dark">
        <View className="flex-row items-center border-b border-line px-5 py-4 dark:border-line-dark">
          <Pressable
            onPress={onClose}
            className="h-10 w-10 items-center justify-center rounded-full bg-surface dark:bg-surface-dark"
          >
            <X size={18} color="#64748b" />
          </Pressable>
          <View className="ml-3 flex-1">
            <Text variant="title" className="text-xl">
              {draft.id ? "Edit role" : "Create a role"}
            </Text>
            <Text variant="micro" className="mt-1">
              {draft.permissionKeys.length} permissions selected
            </Text>
          </View>
        </View>
        <ScrollView
          contentContainerClassName="gap-4 px-5 py-5"
          keyboardShouldPersistTaps="handled"
        >
          {draft.sourceName ? (
            <Card className="border-primary bg-primary/5">
              <View className="flex-row items-center gap-2">
                <Copy size={16} color="#059669" />
                <Text variant="label" className="text-primary  pt-1">
                  Copied from {draft.sourceName}
                </Text>
              </View>
              <Text variant="subtitle" className="mt-2 text-xs">
                This is an independent draft. Adjust any permission before
                saving.
              </Text>
            </Card>
          ) : null}
          <Input
            label="Role name"
            value={draft.name}
            onChangeText={(name) => onChange({ ...draft, name })}
            placeholder="Content operations"
          />
          <Input
            label="Description"
            value={draft.description}
            onChangeText={(description) => onChange({ ...draft, description })}
            multiline
            className="min-h-24 py-3"
          />
          <Input
            value={search}
            onChangeText={setSearch}
            placeholder="Search permissions…"
            returnKeyType="search"
            leftIcon={<Search size={16} color="#94a3b8" />}
            rightIcon={search ? <X size={16} color="#94a3b8" /> : undefined}
            onRightIconPress={search ? () => setSearch("") : undefined}
            rightIconAccessibilityLabel="Clear permission search"
          />
          <View className="gap-4">
            {Object.entries(grouped).map(([category, items]) => (
              <Card key={category} className="p-0">
                <View className="flex-row items-center justify-between border-b border-line p-4 dark:border-line-dark">
                  <View>
                    <Text variant="label">{category}</Text>
                    <Text variant="micro" className="mt-1">
                      {
                        items.filter((item) =>
                          draft.permissionKeys.includes(item.key),
                        ).length
                      }{" "}
                      of {items.length}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      const keys = items.map((item) => item.key);
                      const all = keys.every((key) =>
                        draft.permissionKeys.includes(key),
                      );
                      onChange({
                        ...draft,
                        permissionKeys: all
                          ? draft.permissionKeys.filter(
                              (key) => !keys.includes(key),
                            )
                          : [...new Set([...draft.permissionKeys, ...keys])],
                      });
                    }}
                  >
                    <Text variant="label" className="text-primary  pt-1">
                      {items.every((item) =>
                        draft.permissionKeys.includes(item.key),
                      )
                        ? "Clear"
                        : "Select all"}
                    </Text>
                  </Pressable>
                </View>
                {items.map((permission, index) => (
                  <Pressable
                    key={permission.id}
                    onPress={() => toggle(permission.key)}
                    className={`flex-row items-start gap-3 p-4 ${index ? "border-t border-line dark:border-line-dark" : ""}`}
                  >
                    <View
                      className={`mt-0.5 h-5 w-5 items-center justify-center rounded border ${draft.permissionKeys.includes(permission.key) ? "border-primary bg-primary" : "border-line dark:border-line-dark"}`}
                    >
                      {draft.permissionKeys.includes(permission.key) ? (
                        <Check size={13} color="white" />
                      ) : null}
                    </View>
                    <View className="flex-1">
                      <View className="flex-row flex-wrap items-center gap-2">
                        <Text variant="label">{permission.name}</Text>
                        <AdminStatusBadge
                          label={permission.riskLevel}
                          tone={
                            permission.riskLevel === "critical"
                              ? "danger"
                              : permission.riskLevel === "sensitive"
                                ? "warning"
                                : "neutral"
                          }
                        />
                      </View>
                      <Text variant="subtitle" className="mt-1 text-xs">
                        {permission.description}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </Card>
            ))}
          </View>
        </ScrollView>
        <View className="border-t border-line bg-surface px-5 py-4 dark:border-line-dark dark:bg-surface-dark">
          <Button
            label={draft.id ? "Save changes" : "Create role"}
            loading={saving}
            disabled={!draft.name.trim() || !draft.description.trim()}
            onPress={onSave}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}
