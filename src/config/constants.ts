/**
 * Application Constants
 * 
 * Central configuration for app-wide constants and defaults.
 */

/**
 * Default node appearance
 */
export const DEFAULT_NODE_STYLE = {
  backgroundColor: '#1e1e1e',
  borderColor: '#3b82f6',
  borderWidth: 1,
  borderRadius: 8,
  headerColor: '#27272a',
} as const;

/**
 * Default node dimensions
 */
export const DEFAULT_NODE_SIZE = {
  width: 300,
  height: 200,
  minWidth: 150,
  minHeight: 100,
  maxWidth: 800,
  maxHeight: 600,
} as const;

/**
 * Canvas configuration
 */
export const CANVAS_CONFIG = {
  minZoom: 0.1,
  maxZoom: 4,
  snapGrid: [15, 15] as [number, number],
  connectionLineStyle: {
    stroke: '#3b82f6',
    strokeWidth: 2,
  },
  defaultViewport: {
    x: 0,
    y: 0,
    zoom: 1,
  },
} as const;

/**
 * Local storage keys
 */
export const STORAGE_KEYS = {
  drawerOpen: 'mosaicflow-drawer-open',
  recentWorkspaces: 'mosaicflow-recent-workspaces',
  lastWorkspace: 'mosaicflow-last-workspace',
  theme: 'mosaicflow-theme',
  preferences: 'mosaicflow-preferences',
  defaultRenderStyles: 'mosaicflow-default-render-styles',
} as const;

/**
 * File extensions
 */
export const FILE_EXTENSIONS = {
  workspace: '.mosaicflow',
  state: '.state.json',
  note: '.md',
  metadata: '.meta.json',
  image: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'ico'],
} as const;

/**
 * Color palette for nodes
 */
export const NODE_COLORS = [
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#84cc16', // Lime
  '#f97316', // Orange
  '#6366f1', // Indigo
] as const;

/**
 * Animation durations (in ms)
 */
export const ANIMATION_DURATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

/**
 * Debounce delays (in ms)
 */
export const DEBOUNCE_DELAY = {
  save: 1000,
  search: 300,
  resize: 100,
} as const;

/**
 * Default render styles for markdown preview
 * These define CSS properties for HTML elements in rendered markdown
 */
export const DEFAULT_RENDER_STYLES: Record<string, Record<string, string>> = {
  h1: {
    'font-size': '1.875em',
    'font-weight': 'bold',
    'margin-bottom': '0.5em',
  },
  h2: {
    'font-size': '1.5em',
    'font-weight': 'bold',
    'margin-bottom': '0.5em',
  },
  h3: {
    'font-size': '1.25em',
    'font-weight': 'bold',
    'margin-bottom': '0.5em',
  },
  p: {
    'margin-bottom': '0.75em',
  },
  code: {
    'font-family': 'monospace',
    'background-color': '#27272a',
    'padding': '0.125em 0.25em',
    'border-radius': '0.25em',
  },
  pre: {
    'background-color': '#18181b',
    'padding': '0.75em',
    'border-radius': '0.5em',
    'overflow-x': 'auto',
  },
  blockquote: {
    'border-left': '3px solid #3b82f6',
    'padding-left': '1em',
    'margin-left': '0',
    'color': '#a1a1aa',
  },
  a: {
    'color': '#60a5fa',
    'text-decoration': 'underline',
  },
  ul: {
    'list-style-type': 'disc',
    'margin-left': '1.5em',
  },
  ol: {
    'list-style-type': 'decimal',
    'margin-left': '1.5em',
  },
  li: {
    'margin-bottom': '0.25em',
  },
  table: {
    'border-collapse': 'collapse',
    'width': '100%',
  },
  th: {
    'border': '1px solid #3f3f46',
    'padding': '0.5em',
    'background-color': '#27272a',
  },
  td: {
    'border': '1px solid #3f3f46',
    'padding': '0.5em',
  },
  hr: {
    'border': 'none',
    'border-top': '1px solid #3f3f46',
    'margin': '1em 0',
  },
  img: {
    'max-width': '100%',
    'border-radius': '0.5em',
  },
};

/**
 * Available HTML tags for render styles
 */
export const AVAILABLE_RENDER_TAGS = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'span', 'strong', 'em',
  'a', 'code', 'pre', 'blockquote',
  'ul', 'ol', 'li',
  'table', 'th', 'td', 'tr',
  'img', 'hr',
] as const;

/**
 * Common CSS properties for render styles
 */
export const AVAILABLE_CSS_PROPERTIES = [
  'font-size', 'font-weight', 'font-style', 'font-family',
  'color', 'background-color',
  'margin', 'margin-top', 'margin-bottom', 'margin-left', 'margin-right',
  'padding', 'padding-top', 'padding-bottom', 'padding-left', 'padding-right',
  'border', 'border-radius', 'border-color', 'border-width', 'border-style',
  'text-decoration', 'text-align', 'line-height', 'letter-spacing',
  'list-style-type', 'max-width', 'width', 'height',
  'overflow', 'overflow-x', 'overflow-y',
] as const;
