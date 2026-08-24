import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { apiClient, setSessionExpiredHandler } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import {
  clearCachedUser,
  clearTokens,
  getCachedUser,
  getTokens,
  setCachedUser,
  setTokens,
} from "@/storage/session";
import type { AuthSession, User } from "@/types";
type AuthValue = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (session: AuthSession) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => Promise<void>;
};
const Context = createContext<AuthValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void Promise.all([getTokens(), getCachedUser()])
      .then(([tokens, cached]) => {
        if (tokens && cached) setUser(cached);
      })
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      client.clear();
      router.replace("/(auth)/login");
    });
    return () => setSessionExpiredHandler(null);
  }, [client]);
  const login = async (session: AuthSession) => {
    await setTokens(session.tokens);
    await setCachedUser(session.user);
    setUser(session.user);
  };
  const updateUser = async (next: User) => {
    setUser(next);
    await setCachedUser(next);
  };
  const logout = async () => {
    try {
      await apiClient.post(ENDPOINTS.auth.logout);
    } catch {}
    await clearTokens();
    await clearCachedUser();
    client.clear();
    setUser(null);
    router.replace("/(auth)/login");
  };
  return (
    <Context.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading: loading,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useAuth() {
  const value = useContext(Context);
  if (!value) throw new Error("useAuth must be inside AuthProvider");
  return value;
}
