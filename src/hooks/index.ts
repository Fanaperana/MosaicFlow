/**
 * Custom Hooks Module
 * 
 * This module exports all custom React hooks.
 * 
 * Example:
 *   import { useLocalStorage, useDebounce } from '@/hooks';
 */

export { useLocalStorage } from './useLocalStorage';
export { useDebounce, useDebouncedCallback } from './useDebounce';
export { useKeyboardShortcuts } from './useKeyboardShortcuts';
export type { ShortcutHandlers } from './useKeyboardShortcuts';
