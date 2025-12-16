// React context and hooks for workspace management

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { workspaceManager, WorkspaceManager } from './WorkspaceManager';
import { open as openDialog } from '@tauri-apps/plugin-dialog';
import { 
  WorkspaceData, 
  WorkspaceState,
  NodeState,
  AnyNodeProperties, 
  EdgeProperties,
  NoteNodeProperties,
  ImageNodeProperties 
} from './types';

// localStorage key for persisting last workspace path
const LAST_WORKSPACE_KEY = 'mosaicflow-last-workspace-path';

interface WorkspaceContextType {
  // State
  isLoaded: boolean;
  isLoading: boolean;
  error: string | null;
  workspacePath: string | null;
  workspaceName: string;
  nodes: AnyNodeProperties[];
  edges: EdgeProperties[];
  
  // Workspace operations
  createWorkspace: (name: string) => Promise<void>;
  openWorkspace: () => Promise<void>;
  openWorkspaceFromPath: (path: string) => Promise<void>;
  tryRestoreLastSession: () => Promise<boolean>;
  saveWorkspace: () => Promise<void>;
  closeWorkspace: () => Promise<void>;
  
  // Node operations
  createNoteNode: (position: { x: number; y: number }, content?: string) => Promise<NoteNodeProperties>;
  createImageNode: (position: { x: number; y: number }, sourcePath: string, filename: string) => Promise<ImageNodeProperties>;
  updateNodeProperties: (id: string, updates: Partial<AnyNodeProperties>) => Promise<void>;
  updateNodePosition: (id: string, position: { x: number; y: number }) => Promise<void>;
  updateNoteContent: (id: string, content: string) => Promise<void>;
  getNoteContent: (id: string) => Promise<string>;
  getImagePath: (imageId: string) => Promise<string>;
  deleteNode: (id: string) => Promise<void>;
  
  // Edge operations
  createEdge: (source: string, target: string, sourceHandle?: string, targetHandle?: string) => EdgeProperties;
  updateEdgeProperties: (id: string, updates: Partial<EdgeProperties>) => void;
  deleteEdge: (id: string) => void;
  
  // Search & filter
  searchNodes: (query: string) => Promise<AnyNodeProperties[]>;
  getNodesByTag: (tag: string) => AnyNodeProperties[];
  getAllTags: () => string[];
  
  // Viewport
  updateViewport: (viewport: { x: number; y: number; zoom: number }) => void;
  getViewport: () => { x: number; y: number; zoom: number } | null;
  
  // State persistence (for restoring node positions, viewport, etc.)
  loadState: () => Promise<WorkspaceState | null>;
  saveState: (stateUpdate: Partial<WorkspaceState>) => Promise<void>;
  updateNodeState: (nodeId: string, update: Partial<NodeState>) => void;
  updateViewportState: (viewport: { x: number; y: number; zoom: number }) => void;
  updateSelectionState: (selectedNodeIds: string[], selectedEdgeIds: string[]) => void;
  getState: () => WorkspaceState | null;
  
  // Manager instance (for advanced usage)
  manager: WorkspaceManager;
}

const WorkspaceContext = createContext<WorkspaceContextType | null>(null);

interface WorkspaceProviderProps {
  children: ReactNode;
}

export function WorkspaceProvider({ children }: WorkspaceProviderProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [workspacePath, setWorkspacePath] = useState<string | null>(null);
  const [workspaceName, setWorkspaceName] = useState('');
  const [nodes, setNodes] = useState<AnyNodeProperties[]>([]);
  const [edges, setEdges] = useState<EdgeProperties[]>([]);

  // Subscribe to workspace changes
  useEffect(() => {
    const unsubscribe = workspaceManager.onChange((data: WorkspaceData) => {
      setNodes(Object.values(data.nodes));
      setEdges(Object.values(data.edges));
      setWorkspaceName(data.metadata.name);
    });

    return () => unsubscribe();
  }, []);

  // Workspace operations
  const createWorkspace = useCallback(async (name: string) => {
    setIsLoading(true);
    setError(null);
    try {
      // Open folder picker to select location
      const selectedPath = await openDialog({
        directory: true,
        title: 'Select folder for new workspace',
      });
      
      if (!selectedPath) {
        setIsLoading(false);
        return;
      }
      
      const path = `${selectedPath}/${name}`;
      const data = await workspaceManager.createWorkspace(path, name);
      setWorkspacePath(path);
      setWorkspaceName(data.metadata.name);
      setNodes(Object.values(data.nodes));
      setEdges(Object.values(data.edges));
      setIsLoaded(true);
      
      // Save to localStorage for session persistence
      localStorage.setItem(LAST_WORKSPACE_KEY, path);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create workspace');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const openWorkspace = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Open folder picker
      const selectedPath = await openDialog({
        directory: true,
        title: 'Open workspace folder',
      });
      
      if (!selectedPath) {
        setIsLoading(false);
        return;
      }
      
      const data = await workspaceManager.initWorkspace(selectedPath);
      setWorkspacePath(selectedPath);
      setWorkspaceName(data.metadata.name);
      setNodes(Object.values(data.nodes));
      setEdges(Object.values(data.edges));
      setIsLoaded(true);
      
      // Save to localStorage for session persistence
      localStorage.setItem(LAST_WORKSPACE_KEY, selectedPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open workspace');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Open workspace from a specific path (for session restore)
  const openWorkspaceFromPath = useCallback(async (path: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await workspaceManager.initWorkspace(path);
      setWorkspacePath(path);
      setWorkspaceName(data.metadata.name);
      setNodes(Object.values(data.nodes));
      setEdges(Object.values(data.edges));
      setIsLoaded(true);
      
      // Update localStorage in case path was updated
      localStorage.setItem(LAST_WORKSPACE_KEY, path);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open workspace');
      // Clear the invalid path from localStorage
      localStorage.removeItem(LAST_WORKSPACE_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Try to restore the last session from localStorage
  const tryRestoreLastSession = useCallback(async (): Promise<boolean> => {
    const lastPath = localStorage.getItem(LAST_WORKSPACE_KEY);
    if (!lastPath) {
      return false;
    }
    
    try {
      await openWorkspaceFromPath(lastPath);
      return true;
    } catch {
      // Failed to restore, clear the stored path
      localStorage.removeItem(LAST_WORKSPACE_KEY);
      return false;
    }
  }, [openWorkspaceFromPath]);

  const saveWorkspace = useCallback(async () => {
    try {
      await workspaceManager.save();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save workspace');
    }
  }, []);

  const closeWorkspace = useCallback(async () => {
    await workspaceManager.close();
    setWorkspacePath(null);
    setWorkspaceName('');
    setNodes([]);
    setEdges([]);
    setIsLoaded(false);
  }, []);

  // Node operations
  const createNoteNode = useCallback(async (position: { x: number; y: number }, content?: string) => {
    return workspaceManager.createNoteNode(position, content);
  }, []);

  const createImageNode = useCallback(async (
    position: { x: number; y: number }, 
    sourcePath: string, 
    filename: string
  ) => {
    return workspaceManager.createImageNode(position, sourcePath, filename);
  }, []);

  const updateNodeProperties = useCallback(async (id: string, updates: Partial<AnyNodeProperties>) => {
    await workspaceManager.updateNodeProperties(id, updates);
  }, []);

  const updateNodePosition = useCallback(async (id: string, position: { x: number; y: number }) => {
    await workspaceManager.updateNodeProperties(id, { position });
  }, []);

  const updateNoteContent = useCallback(async (id: string, content: string) => {
    await workspaceManager.updateNoteContent(id, content);
  }, []);

  const getNoteContent = useCallback(async (id: string) => {
    return workspaceManager.getNoteContent(id);
  }, []);

  const getImagePath = useCallback(async (imageId: string) => {
    return workspaceManager.getImagePath(imageId);
  }, []);

  const deleteNode = useCallback(async (id: string) => {
    await workspaceManager.deleteNode(id);
  }, []);

  // Edge operations
  const createEdge = useCallback((
    source: string, 
    target: string, 
    sourceHandle?: string, 
    targetHandle?: string
  ) => {
    return workspaceManager.createEdge(source, target, sourceHandle, targetHandle);
  }, []);

  const updateEdgeProperties = useCallback((id: string, updates: Partial<EdgeProperties>) => {
    workspaceManager.updateEdgeProperties(id, updates);
  }, []);

  const deleteEdge = useCallback((id: string) => {
    workspaceManager.deleteEdge(id);
  }, []);

  // Search & filter
  const searchNodes = useCallback(async (query: string) => {
    return workspaceManager.searchNodes(query);
  }, []);

  const getNodesByTag = useCallback((tag: string) => {
    return workspaceManager.getNodesByTag(tag);
  }, []);

  const getAllTags = useCallback(() => {
    return workspaceManager.getAllTags();
  }, []);

  // Viewport
  const updateViewport = useCallback((viewport: { x: number; y: number; zoom: number }) => {
    workspaceManager.updateViewport(viewport);
  }, []);

  const getViewport = useCallback(() => {
    return workspaceManager.getData()?.metadata.viewport || null;
  }, []);

  // State persistence methods
  const loadState = useCallback(async () => {
    return workspaceManager.loadState();
  }, []);

  const saveState = useCallback(async (stateUpdate: Partial<WorkspaceState>) => {
    return workspaceManager.saveState(stateUpdate);
  }, []);

  const updateNodeState = useCallback((nodeId: string, update: Partial<NodeState>) => {
    workspaceManager.updateNodeState(nodeId, update);
  }, []);

  const updateViewportState = useCallback((viewport: { x: number; y: number; zoom: number }) => {
    workspaceManager.updateViewportState(viewport);
  }, []);

  const updateSelectionState = useCallback((selectedNodeIds: string[], selectedEdgeIds: string[]) => {
    workspaceManager.updateSelectionState(selectedNodeIds, selectedEdgeIds);
  }, []);

  const getState = useCallback(() => {
    return workspaceManager.getState();
  }, []);

  const value: WorkspaceContextType = {
    isLoaded,
    isLoading,
    error,
    workspacePath,
    workspaceName,
    nodes,
    edges,
    createWorkspace,
    openWorkspace,
    openWorkspaceFromPath,
    tryRestoreLastSession,
    saveWorkspace,
    closeWorkspace,
    createNoteNode,
    createImageNode,
    updateNodeProperties,
    updateNodePosition,
    updateNoteContent,
    getNoteContent,
    getImagePath,
    deleteNode,
    createEdge,
    updateEdgeProperties,
    deleteEdge,
    searchNodes,
    getNodesByTag,
    getAllTags,
    updateViewport,
    getViewport,
    loadState,
    saveState,
    updateNodeState,
    updateViewportState,
    updateSelectionState,
    getState,
    manager: workspaceManager,
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextType {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}

// Hook for individual node
export function useNode(id: string): AnyNodeProperties | undefined {
  const { nodes } = useWorkspace();
  return nodes.find(n => n.id === id);
}

// Hook for note content with auto-save
export function useNoteContent(id: string) {
  const { getNoteContent, updateNoteContent } = useWorkspace();
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const saveTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    
    getNoteContent(id).then(c => {
      if (mounted) {
        setContent(c);
        setIsLoading(false);
      }
    });

    return () => { mounted = false; };
  }, [id, getNoteContent]);

  const updateContent = useCallback((newContent: string) => {
    setContent(newContent);
    
    // Debounced save
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      updateNoteContent(id, newContent);
    }, 500);
  }, [id, updateNoteContent]);

  return { content, updateContent, isLoading };
}
