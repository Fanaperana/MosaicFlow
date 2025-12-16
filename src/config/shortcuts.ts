/**
 * Keyboard Shortcuts Configuration
 * 
 * Central place to define all keyboard shortcuts in the application.
 * This makes it easy to customize and avoid conflicts.
 */

export interface KeyboardShortcut {
  key: string;
  modifiers?: ('ctrl' | 'cmd' | 'shift' | 'alt')[];
  description: string;
  action: string;
}

/**
 * Global keyboard shortcuts
 */
export const KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
  // File operations
  { key: 's', modifiers: ['cmd'], description: 'Save workspace', action: 'save' },
  { key: 'o', modifiers: ['cmd'], description: 'Open workspace', action: 'open' },
  { key: 'k', modifiers: ['cmd'], description: 'Open command palette', action: 'commandPalette' },
  
  // Node operations
  { key: 'n', modifiers: [], description: 'Add note node', action: 'addNote' },
  { key: 'i', modifiers: [], description: 'Add image node', action: 'addImage' },
  { key: 'l', modifiers: [], description: 'Add link node', action: 'addLink' },
  { key: 'g', modifiers: [], description: 'Add group node', action: 'addGroup' },
  
  // Interaction modes
  { key: 'v', modifiers: [], description: 'Select mode', action: 'selectMode' },
  { key: 'h', modifiers: [], description: 'Pan mode', action: 'panMode' },
  { key: 'm', modifiers: [], description: 'Move mode', action: 'dragMode' },
  
  // Selection operations
  { key: 'a', modifiers: ['cmd'], description: 'Select all', action: 'selectAll' },
  { key: 'd', modifiers: ['cmd'], description: 'Duplicate selection', action: 'duplicate' },
  { key: 'Backspace', modifiers: [], description: 'Delete selection', action: 'delete' },
  { key: 'Delete', modifiers: [], description: 'Delete selection', action: 'delete' },
  
  // View operations
  { key: '0', modifiers: ['cmd'], description: 'Fit view', action: 'fitView' },
  { key: '=', modifiers: ['cmd'], description: 'Zoom in', action: 'zoomIn' },
  { key: '-', modifiers: ['cmd'], description: 'Zoom out', action: 'zoomOut' },
  
  // Escape
  { key: 'Escape', modifiers: [], description: 'Clear selection / Close panel', action: 'escape' },
];

/**
 * Format shortcut for display (e.g., "⌘K")
 */
export function formatShortcut(shortcut: KeyboardShortcut): string {
  const modifierSymbols: Record<string, string> = {
    ctrl: '⌃',
    cmd: '⌘',
    shift: '⇧',
    alt: '⌥',
  };

  const parts: string[] = [];
  
  if (shortcut.modifiers) {
    for (const mod of shortcut.modifiers) {
      parts.push(modifierSymbols[mod] || mod);
    }
  }
  
  parts.push(shortcut.key.toUpperCase());
  
  return parts.join('');
}

/**
 * Check if a keyboard event matches a shortcut
 */
export function matchesShortcut(event: KeyboardEvent, shortcut: KeyboardShortcut): boolean {
  const key = event.key.toLowerCase();
  const shortcutKey = shortcut.key.toLowerCase();
  
  if (key !== shortcutKey) return false;
  
  const modifiers = shortcut.modifiers || [];
  
  const needsCmd = modifiers.includes('cmd');
  const needsCtrl = modifiers.includes('ctrl');
  const needsShift = modifiers.includes('shift');
  const needsAlt = modifiers.includes('alt');
  
  // On Mac, cmd is metaKey; on Windows, we use ctrlKey
  const hasCmd = event.metaKey || event.ctrlKey;
  const hasShift = event.shiftKey;
  const hasAlt = event.altKey;
  
  if (needsCmd && !hasCmd) return false;
  if (!needsCmd && !needsCtrl && hasCmd) return false;
  if (needsShift && !hasShift) return false;
  if (!needsShift && hasShift) return false;
  if (needsAlt && !hasAlt) return false;
  if (!needsAlt && hasAlt) return false;
  
  return true;
}
