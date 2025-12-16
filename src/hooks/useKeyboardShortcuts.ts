/**
 * useKeyboardShortcuts Hook
 * 
 * Handle keyboard shortcuts with proper event management.
 * 
 * @example
 * useKeyboardShortcuts({
 *   save: () => handleSave(),
 *   commandPalette: () => setOpen(true),
 * });
 */

import { useEffect, useCallback } from 'react';
import { KEYBOARD_SHORTCUTS, matchesShortcut } from '../config/shortcuts';

export type ShortcutHandlers = Partial<Record<string, () => void>>;

/**
 * Check if the user is currently editing text (input, textarea, contentEditable, or CodeMirror)
 */
function isUserEditing(target: HTMLElement): boolean {
  // Check if target is an input or textarea
  if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
    return true;
  }
  
  // Check for contentEditable (CodeMirror 6 uses this)
  if (target.isContentEditable) {
    return true;
  }
  
  // Check for CodeMirror editor (used in note nodes)
  if (target.closest('.cm-editor') || target.closest('.cm-content')) {
    return true;
  }
  
  // Check if inside a node that's in edit mode
  if (target.closest('.note-node')?.querySelector('.cm-editor')) {
    return true;
  }
  
  // Check for any element with role="textbox"
  if (target.getAttribute('role') === 'textbox' || target.closest('[role="textbox"]')) {
    return true;
  }
  
  return false;
}

// Shortcuts that should NEVER trigger while editing text (no matter what)
const BLOCKED_WHILE_EDITING = [
  'delete',        // Backspace/Delete - user wants to delete text, not nodes
  'addNote',       // N key
  'addImage',      // I key  
  'addLink',       // L key
  'addGroup',      // G key
  'selectMode',    // V key
  'panMode',       // H key
  'dragMode',      // M key
];

export function useKeyboardShortcuts(
  handlers: ShortcutHandlers,
  options: { enabled?: boolean } = {}
) {
  const { enabled = true } = options;

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isEditing = isUserEditing(target);

      for (const shortcut of KEYBOARD_SHORTCUTS) {
        if (matchesShortcut(event, shortcut)) {
          const handler = handlers[shortcut.action];
          
          // Block these shortcuts completely while editing
          if (isEditing && BLOCKED_WHILE_EDITING.includes(shortcut.action)) {
            return; // Let the event pass through to the editor
          }
          
          // Some shortcuts should work even when editing
          const alwaysActive = ['save', 'commandPalette', 'escape'].includes(shortcut.action);
          
          if (handler && (alwaysActive || !isEditing)) {
            event.preventDefault();
            handler();
            return;
          }
        }
      }
    },
    [handlers]
  );

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, handleKeyDown]);
}
