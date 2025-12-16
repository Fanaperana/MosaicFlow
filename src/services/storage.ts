/**
 * Storage Service
 * 
 * Handles local storage operations with type safety and error handling.
 */

import { STORAGE_KEYS } from '../config/constants';

/**
 * Get an item from localStorage with type safety
 */
export function getStorageItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item === null) {
      return defaultValue;
    }
    return JSON.parse(item) as T;
  } catch (error) {
    console.error(`Error reading from localStorage key "${key}":`, error);
    return defaultValue;
  }
}

/**
 * Set an item in localStorage with error handling
 */
export function setStorageItem<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error writing to localStorage key "${key}":`, error);
    return false;
  }
}

/**
 * Remove an item from localStorage
 */
export function removeStorageItem(key: string): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing localStorage key "${key}":`, error);
    return false;
  }
}

/**
 * Clear all app-related storage items
 */
export function clearAppStorage(): void {
  (Object.values(STORAGE_KEYS) as string[]).forEach(key => {
    removeStorageItem(key);
  });
}

/**
 * Get recent workspaces from storage
 */
export function getRecentWorkspaces(): string[] {
  return getStorageItem<string[]>(STORAGE_KEYS.recentWorkspaces, []);
}

/**
 * Add a workspace to recent workspaces
 */
export function addRecentWorkspace(path: string, maxItems: number = 10): void {
  const recent = getRecentWorkspaces();
  const filtered = recent.filter(p => p !== path);
  const updated = [path, ...filtered].slice(0, maxItems);
  setStorageItem(STORAGE_KEYS.recentWorkspaces, updated);
}

/**
 * Remove a workspace from recent workspaces
 */
export function removeRecentWorkspace(path: string): void {
  const recent = getRecentWorkspaces();
  const filtered = recent.filter(p => p !== path);
  setStorageItem(STORAGE_KEYS.recentWorkspaces, filtered);
}

/**
 * Get the last opened workspace path
 */
export function getLastWorkspacePath(): string | null {
  return getStorageItem<string | null>(STORAGE_KEYS.lastWorkspace, null);
}

/**
 * Set the last opened workspace path
 */
export function setLastWorkspacePath(path: string | null): void {
  if (path) {
    setStorageItem(STORAGE_KEYS.lastWorkspace, path);
  } else {
    removeStorageItem(STORAGE_KEYS.lastWorkspace);
  }
}
