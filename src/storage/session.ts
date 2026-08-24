import * as SecureStore from "expo-secure-store";
import type { Tokens, User } from "@/types";
const TOKENS = "socialssync.tokens";
const USER = "socialssync.user";
export async function getTokens() {
  const value = await SecureStore.getItemAsync(TOKENS);
  return value ? (JSON.parse(value) as Tokens) : null;
}
export const setTokens = (tokens: Tokens) =>
  SecureStore.setItemAsync(TOKENS, JSON.stringify(tokens));
export const clearTokens = () => SecureStore.deleteItemAsync(TOKENS);
export async function getCachedUser() {
  const value = await SecureStore.getItemAsync(USER);
  return value ? (JSON.parse(value) as User) : null;
}
export const setCachedUser = (user: User) =>
  SecureStore.setItemAsync(USER, JSON.stringify(user));
export const clearCachedUser = () => SecureStore.deleteItemAsync(USER);
