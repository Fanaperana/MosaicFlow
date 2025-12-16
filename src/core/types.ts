// Core types for the MosaicFlow application

export type NodeType = 
  | 'note' 
  | 'image' 
  | 'link' 
  | 'group' 
  | 'map' 
  | 'timestamp' 
  | 'router' 
  | 'snapshot' 
  | 'linklist' 
  | 'code' 
  | 'action'
  | 'person'
  | 'organization'
  | 'domain'
  | 'hash'
  | 'credential'
  | 'socialpost';

export type ViewMode = 'edit' | 'preview';

export type EdgeType = 'default' | 'straight' | 'step' | 'smoothstep';

// Interaction/Cursor modes for the canvas
export type InteractionMode = 'select' | 'pan' | 'drag';

// Base properties shared by all nodes
export interface BaseNodeProperties {
  id: string;
  type: NodeType;
  title: string;
  color: string;
  borderColor: string;
  borderWidth: number;
  showHeader: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  position: { x: number; y: number };
  size?: { width: number; height: number };
  zIndex?: number;
  locked?: boolean;
}

// Note-specific properties
export interface NoteNodeProperties extends BaseNodeProperties {
  type: 'note';
  viewMode: ViewMode;
  // Content is stored in separate .md file
}

// Image-specific properties
export interface ImageNodeProperties extends BaseNodeProperties {
  type: 'image';
  imageId: string; // References file in images folder
  originalFilename: string;
  caption: string;
  fitMode: 'contain' | 'cover' | 'fill';
}

// Link/URL node properties
export interface LinkNodeProperties extends BaseNodeProperties {
  type: 'link';
  url: string;
  favicon?: string;
  description?: string;
  thumbnailId?: string;
}

// Group node for organizing other nodes
export interface GroupNodeProperties extends BaseNodeProperties {
  type: 'group';
  childNodeIds: string[];
  collapsed: boolean;
}

// Union type of all node properties
export type AnyNodeProperties = 
  | NoteNodeProperties 
  | ImageNodeProperties 
  | LinkNodeProperties 
  | GroupNodeProperties;

// Edge properties for connections
export interface EdgeProperties {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  label?: string;
  type: EdgeType;
  color: string;
  width: number;
  animated: boolean;
  dashed: boolean;
  markerStart?: boolean;
  markerEnd?: boolean;
  createdAt: string;
  updatedAt: string;
}

// Workspace metadata
export interface WorkspaceMetadata {
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  version: string;
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
  settings: WorkspaceSettings;
}

// Workspace settings
export interface WorkspaceSettings {
  autoSave: boolean;
  autoSaveInterval: number; // ms
  theme: 'dark' | 'light';
  gridSize: number;
  snapToGrid: boolean;
  showMinimap: boolean;
  defaultNodeColor: string;
  defaultEdgeColor: string;
}

// Full workspace structure (stored in workspace.json)
export interface WorkspaceData {
  metadata: WorkspaceMetadata;
  nodes: Record<string, AnyNodeProperties>;
  edges: Record<string, EdgeProperties>;
}

// Workspace state - stores UI state like node positions, dimensions, selection, viewport
// This is saved separately to allow fast state restoration
export interface WorkspaceState {
  version: string;
  lastSaved: string;
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
  nodes: Record<string, NodeState>;
  selectedNodeIds: string[];
  selectedEdgeIds: string[];
}

// Individual node state (position, dimensions, collapsed state, etc.)
export interface NodeState {
  id: string;
  position: { x: number; y: number };
  width?: number;
  height?: number;
  zIndex?: number;
  collapsed?: boolean;
  selected?: boolean;
}

// File structure constants
export const WORKSPACE_STRUCTURE = {
  METADATA_FILE: 'workspace.json',
  STATE_FILE: 'state.json',
  NOTES_FOLDER: 'notes',
  IMAGES_FOLDER: 'images',
  PROPERTIES_FOLDER: 'properties',
  EXPORTS_FOLDER: 'exports',
} as const;

// Default values
export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettings = {
  autoSave: true,
  autoSaveInterval: 1000,
  theme: 'dark',
  gridSize: 20,
  snapToGrid: false,
  showMinimap: true,
  defaultNodeColor: '#1e1e1e',
  defaultEdgeColor: '#555555',
};

export const DEFAULT_NOTE_PROPERTIES: Omit<NoteNodeProperties, 'id' | 'position' | 'createdAt' | 'updatedAt'> = {
  type: 'note',
  title: 'New Note',
  color: '#1e1e1e',
  borderColor: '#333333',
  borderWidth: 1,
  showHeader: true,
  tags: [],
  viewMode: 'edit',
};

export const DEFAULT_IMAGE_PROPERTIES: Omit<ImageNodeProperties, 'id' | 'position' | 'createdAt' | 'updatedAt' | 'imageId' | 'originalFilename'> = {
  type: 'image',
  title: 'Image',
  color: '#1e1e1e',
  borderColor: '#333333',
  borderWidth: 1,
  showHeader: true,
  tags: [],
  caption: '',
  fitMode: 'contain',
};

export const DEFAULT_EDGE_PROPERTIES: Omit<EdgeProperties, 'id' | 'source' | 'target' | 'createdAt' | 'updatedAt'> = {
  type: 'default',
  color: '#555555',
  width: 1,
  animated: false,
  dashed: false,
  markerEnd: true,
};
