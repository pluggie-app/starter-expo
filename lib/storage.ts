import { localStorageAdapter, type SessionStorage } from "@pluggie/sdk/client";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

type Store = Pick<typeof SecureStore, "getItemAsync" | "setItemAsync" | "deleteItemAsync">;

/** The SDK's session storage on the device's keychain or keystore. */
export function secureStoreAdapter(store: Store = SecureStore): SessionStorage {
  return {
    getItem: (key) => store.getItemAsync(key),
    setItem: (key, value) => store.setItemAsync(key, value),
    removeItem: (key) => store.deleteItemAsync(key),
  };
}

/** Secure store on a phone; SecureStore has no web build, so the browser uses localStorage. */
export function createSessionStorage(): SessionStorage {
  return Platform.OS === "web" ? localStorageAdapter() : secureStoreAdapter();
}
