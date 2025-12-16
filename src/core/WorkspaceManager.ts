// Workspace Manager - Handles all file operations and workspace structure

import { 
  mkdir, 
  writeTextFile, 
  readTextFile, 
  exists,
  remove,
  copyFile,
} from '@tauri-apps/plugin-fs';
import { join } from '@tauri-apps/api/path';
import { v4 as uuidv4 } from 'uuid';
import {
  WorkspaceData,
  WorkspaceMetadata,
  WorkspaceState,
  NodeState,
  AnyNodeProperties,
  EdgeProperties,
  NoteNodeProperties,
  ImageNodeProperties,
  WORKSPACE_STRUCTURE,
  DEFAULT_WORKSPACE_SETTINGS,
  DEFAULT_NOTE_PROPERTIES,
  DEFAULT_IMAGE_PROPERTIES,
  DEFAULT_EDGE_PROPERTIES,
} from './types';

export class WorkspaceManager {
  private workspacePath: string | null = null;
  private data: WorkspaceData | null = null;
  private state: WorkspaceState | null = null;
  private saveTimeout: ReturnType<typeof setTimeout> | null = null;
  private stateTimeout: ReturnType<typeof setTimeout> | null = null;
  private onChangeCallbacks: Set<(data: WorkspaceData) => void> = new Set();

  // Initialize or load a workspace
  async initWorkspace(path: string, name?: string): Promise<WorkspaceData> {
    this.workspacePath = path;
    
    const metadataPath = await join(path, WORKSPACE_STRUCTURE.METADATA_FILE);
    const workspaceExists = await exists(metadataPath);

    if (workspaceExists) {
      return this.loadWorkspace(path);
    } else {
      return this.createWorkspace(path, name || 'Untitled Workspace');
    }
  }

  // Create a new workspace
  async createWorkspace(path: string, name: string): Promise<WorkspaceData> {
    this.workspacePath = path;

    // Create folder structure
    await mkdir(path, { recursive: true });
    await mkdir(await join(path, WORKSPACE_STRUCTURE.NOTES_FOLDER), { recursive: true });
    await mkdir(await join(path, WORKSPACE_STRUCTURE.IMAGES_FOLDER), { recursive: true });
    await mkdir(await join(path, WORKSPACE_STRUCTURE.PROPERTIES_FOLDER), { recursive: true });
    await mkdir(await join(path, WORKSPACE_STRUCTURE.EXPORTS_FOLDER), { recursive: true });

    const now = new Date().toISOString();
    
    const metadata: WorkspaceMetadata = {
      name,
      description: '',
      createdAt: now,
      updatedAt: now,
      version: '1.0.0',
      viewport: { x: 0, y: 0, zoom: 1 },
      settings: { ...DEFAULT_WORKSPACE_SETTINGS },
    };

    this.data = {
      metadata,
      nodes: {},
      edges: {},
    };

    await this.saveWorkspace();
    return this.data;
  }

  // Load existing workspace
  async loadWorkspace(path: string): Promise<WorkspaceData> {
    this.workspacePath = path;
    
    const metadataPath = await join(path, WORKSPACE_STRUCTURE.METADATA_FILE);
    const content = await readTextFile(metadataPath);
    this.data = JSON.parse(content);
    
    return this.data!;
  }

  // Save workspace metadata and all data
  async saveWorkspace(): Promise<void> {
    if (!this.workspacePath || !this.data) return;

    this.data.metadata.updatedAt = new Date().toISOString();
    
    const metadataPath = await join(this.workspacePath, WORKSPACE_STRUCTURE.METADATA_FILE);
    await writeTextFile(metadataPath, JSON.stringify(this.data, null, 2));
  }

  // ==================== STATE MANAGEMENT ====================

  // Load state from state.json (node positions, viewport, etc.)
  async loadState(): Promise<WorkspaceState | null> {
    if (!this.workspacePath) return null;

    try {
      const statePath = await join(this.workspacePath, WORKSPACE_STRUCTURE.STATE_FILE);
      const stateExists = await exists(statePath);
      
      if (stateExists) {
        const content = await readTextFile(statePath);
        this.state = JSON.parse(content);
        return this.state;
      }
    } catch (error) {
      console.warn('Failed to load state:', error);
    }
    
    return null;
  }

  // Save state to state.json
  async saveState(stateUpdate: Partial<WorkspaceState>): Promise<void> {
    if (!this.workspacePath) return;

    const now = new Date().toISOString();
    
    // Merge with existing state or create new
    this.state = {
      version: '1.0.0',
      lastSaved: now,
      viewport: stateUpdate.viewport || this.state?.viewport || { x: 0, y: 0, zoom: 1 },
      nodes: stateUpdate.nodes || this.state?.nodes || {},
      selectedNodeIds: stateUpdate.selectedNodeIds || this.state?.selectedNodeIds || [],
      selectedEdgeIds: stateUpdate.selectedEdgeIds || this.state?.selectedEdgeIds || [],
    };

    const statePath = await join(this.workspacePath, WORKSPACE_STRUCTURE.STATE_FILE);
    await writeTextFile(statePath, JSON.stringify(this.state, null, 2));
  }

  // Debounced state save (for frequent updates like dragging)
  scheduleStateSave(stateUpdate: Partial<WorkspaceState>): void {
    if (this.stateTimeout) {
      clearTimeout(this.stateTimeout);
    }
    
    this.stateTimeout = setTimeout(async () => {
      await this.saveState(stateUpdate);
      console.log('Auto-saved workspace state');
    }, 500); // Save state after 500ms of inactivity
  }

  // Get current state
  getState(): WorkspaceState | null {
    return this.state;
  }

  // Update node state (position, dimensions, etc.)
  updateNodeState(nodeId: string, update: Partial<NodeState>): void {
    if (!this.state) {
      this.state = {
        version: '1.0.0',
        lastSaved: new Date().toISOString(),
        viewport: { x: 0, y: 0, zoom: 1 },
        nodes: {},
        selectedNodeIds: [],
        selectedEdgeIds: [],
      };
    }

    this.state.nodes[nodeId] = {
      ...this.state.nodes[nodeId],
      id: nodeId,
      position: update.position || this.state.nodes[nodeId]?.position || { x: 0, y: 0 },
      ...update,
    };

    // Schedule debounced save
    this.scheduleStateSave({ nodes: this.state.nodes });
  }

  // Update viewport state
  updateViewportState(viewport: { x: number; y: number; zoom: number }): void {
    if (!this.state) {
      this.state = {
        version: '1.0.0',
        lastSaved: new Date().toISOString(),
        viewport,
        nodes: {},
        selectedNodeIds: [],
        selectedEdgeIds: [],
      };
    } else {
      this.state.viewport = viewport;
    }

    // Schedule debounced save
    this.scheduleStateSave({ viewport });
  }

  // Update selection state
  updateSelectionState(selectedNodeIds: string[], selectedEdgeIds: string[]): void {
    if (!this.state) {
      this.state = {
        version: '1.0.0',
        lastSaved: new Date().toISOString(),
        viewport: { x: 0, y: 0, zoom: 1 },
        nodes: {},
        selectedNodeIds,
        selectedEdgeIds,
      };
    } else {
      this.state.selectedNodeIds = selectedNodeIds;
      this.state.selectedEdgeIds = selectedEdgeIds;
    }

    // Schedule debounced save
    this.scheduleStateSave({ selectedNodeIds, selectedEdgeIds });
  }

  // Alias for saveWorkspace
  async save(): Promise<void> {
    return this.saveWorkspace();
  }

  // Debounced auto-save
  scheduleSave(): void {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }
    
    this.saveTimeout = setTimeout(async () => {
      await this.saveWorkspace();
      console.log('Auto-saved workspace');
    }, this.data?.metadata.settings.autoSaveInterval || 1000);
  }

  // Notify all listeners of changes
  private notifyChange(): void {
    if (this.data) {
      this.onChangeCallbacks.forEach(cb => cb(this.data!));
    }
  }

  // Subscribe to changes
  onChange(callback: (data: WorkspaceData) => void): () => void {
    this.onChangeCallbacks.add(callback);
    return () => this.onChangeCallbacks.delete(callback);
  }

  // ==================== NODE OPERATIONS ====================

  // Create a new note node
  async createNoteNode(position: { x: number; y: number }, content: string = ''): Promise<NoteNodeProperties> {
    if (!this.data || !this.workspacePath) throw new Error('Workspace not initialized');

    const id = uuidv4();
    const now = new Date().toISOString();

    const node: NoteNodeProperties = {
      ...DEFAULT_NOTE_PROPERTIES,
      id,
      position,
      createdAt: now,
      updatedAt: now,
    };

    // Save content to notes folder
    const notePath = await join(this.workspacePath, WORKSPACE_STRUCTURE.NOTES_FOLDER, `${id}.md`);
    await writeTextFile(notePath, content);

    // Save properties
    const propsPath = await join(this.workspacePath, WORKSPACE_STRUCTURE.PROPERTIES_FOLDER, `${id}.json`);
    await writeTextFile(propsPath, JSON.stringify(node, null, 2));

    // Add to workspace data
    this.data.nodes[id] = node;
    this.scheduleSave();
    this.notifyChange();

    return node;
  }

  // Create an image node from a file
  async createImageNode(
    position: { x: number; y: number }, 
    sourcePath: string,
    originalFilename: string
  ): Promise<ImageNodeProperties> {
    if (!this.data || !this.workspacePath) throw new Error('Workspace not initialized');

    const id = uuidv4();
    const imageId = uuidv4();
    const now = new Date().toISOString();

    // Get file extension
    const ext = originalFilename.split('.').pop() || 'png';
    const imageFilename = `${imageId}.${ext}`;

    // Copy image to images folder
    const imageDest = await join(this.workspacePath, WORKSPACE_STRUCTURE.IMAGES_FOLDER, imageFilename);
    await copyFile(sourcePath, imageDest);

    const node: ImageNodeProperties = {
      ...DEFAULT_IMAGE_PROPERTIES,
      id,
      imageId: imageFilename,
      originalFilename,
      position,
      createdAt: now,
      updatedAt: now,
    };

    // Save properties
    const propsPath = await join(this.workspacePath, WORKSPACE_STRUCTURE.PROPERTIES_FOLDER, `${id}.json`);
    await writeTextFile(propsPath, JSON.stringify(node, null, 2));

    // Add to workspace data
    this.data.nodes[id] = node;
    this.scheduleSave();
    this.notifyChange();

    return node;
  }

  // Update node properties
  async updateNodeProperties(id: string, updates: Partial<AnyNodeProperties>): Promise<void> {
    if (!this.data || !this.workspacePath) throw new Error('Workspace not initialized');

    const node = this.data.nodes[id];
    if (!node) throw new Error(`Node ${id} not found`);

    const updatedNode = {
      ...node,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.data.nodes[id] = updatedNode as AnyNodeProperties;

    // Save properties file
    const propsPath = await join(this.workspacePath, WORKSPACE_STRUCTURE.PROPERTIES_FOLDER, `${id}.json`);
    await writeTextFile(propsPath, JSON.stringify(updatedNode, null, 2));

    this.scheduleSave();
    this.notifyChange();
  }

  // Update note content
  async updateNoteContent(id: string, content: string): Promise<void> {
    if (!this.data || !this.workspacePath) throw new Error('Workspace not initialized');

    const node = this.data.nodes[id];
    if (!node || node.type !== 'note') throw new Error(`Note ${id} not found`);

    const notePath = await join(this.workspacePath, WORKSPACE_STRUCTURE.NOTES_FOLDER, `${id}.md`);
    await writeTextFile(notePath, content);

    await this.updateNodeProperties(id, { updatedAt: new Date().toISOString() });
  }

  // Get note content
  async getNoteContent(id: string): Promise<string> {
    if (!this.workspacePath) throw new Error('Workspace not initialized');

    const notePath = await join(this.workspacePath, WORKSPACE_STRUCTURE.NOTES_FOLDER, `${id}.md`);
    try {
      return await readTextFile(notePath);
    } catch {
      return '';
    }
  }

  // Get image path for display
  async getImagePath(imageId: string): Promise<string> {
    if (!this.workspacePath) throw new Error('Workspace not initialized');
    return join(this.workspacePath, WORKSPACE_STRUCTURE.IMAGES_FOLDER, imageId);
  }

  // Delete a node
  async deleteNode(id: string): Promise<void> {
    if (!this.data || !this.workspacePath) throw new Error('Workspace not initialized');

    const node = this.data.nodes[id];
    if (!node) return;

    // Delete associated files
    try {
      if (node.type === 'note') {
        const notePath = await join(this.workspacePath, WORKSPACE_STRUCTURE.NOTES_FOLDER, `${id}.md`);
        await remove(notePath);
      } else if (node.type === 'image') {
        const imgNode = node as ImageNodeProperties;
        const imagePath = await join(this.workspacePath, WORKSPACE_STRUCTURE.IMAGES_FOLDER, imgNode.imageId);
        await remove(imagePath);
      }

      const propsPath = await join(this.workspacePath, WORKSPACE_STRUCTURE.PROPERTIES_FOLDER, `${id}.json`);
      await remove(propsPath);
    } catch (err) {
      console.error('Error deleting node files:', err);
    }

    // Remove from data
    delete this.data.nodes[id];

    // Remove associated edges
    const edgesToDelete = Object.values(this.data.edges).filter(
      e => e.source === id || e.target === id
    );
    edgesToDelete.forEach(e => delete this.data!.edges[e.id]);

    this.scheduleSave();
    this.notifyChange();
  }

  // ==================== EDGE OPERATIONS ====================

  // Create an edge
  createEdge(source: string, target: string, sourceHandle?: string, targetHandle?: string): EdgeProperties {
    if (!this.data) throw new Error('Workspace not initialized');

    const id = uuidv4();
    const now = new Date().toISOString();

    const edge: EdgeProperties = {
      ...DEFAULT_EDGE_PROPERTIES,
      id,
      source,
      target,
      sourceHandle,
      targetHandle,
      createdAt: now,
      updatedAt: now,
    };

    this.data.edges[id] = edge;
    this.scheduleSave();
    this.notifyChange();

    return edge;
  }

  // Update edge properties
  updateEdgeProperties(id: string, updates: Partial<EdgeProperties>): void {
    if (!this.data) throw new Error('Workspace not initialized');

    const edge = this.data.edges[id];
    if (!edge) throw new Error(`Edge ${id} not found`);

    this.data.edges[id] = {
      ...edge,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.scheduleSave();
    this.notifyChange();
  }

  // Delete an edge
  deleteEdge(id: string): void {
    if (!this.data) throw new Error('Workspace not initialized');

    delete this.data.edges[id];
    this.scheduleSave();
    this.notifyChange();
  }

  // ==================== UTILITY METHODS ====================

  // Get all nodes
  getNodes(): AnyNodeProperties[] {
    return this.data ? Object.values(this.data.nodes) : [];
  }

  // Get all edges
  getEdges(): EdgeProperties[] {
    return this.data ? Object.values(this.data.edges) : [];
  }

  // Get a single node
  getNode(id: string): AnyNodeProperties | undefined {
    return this.data?.nodes[id];
  }

  // Get a single edge
  getEdge(id: string): EdgeProperties | undefined {
    return this.data?.edges[id];
  }

  // Update viewport
  updateViewport(viewport: { x: number; y: number; zoom: number }): void {
    if (!this.data) return;
    this.data.metadata.viewport = viewport;
    this.scheduleSave();
  }

  // Update workspace metadata
  updateMetadata(updates: Partial<WorkspaceMetadata>): void {
    if (!this.data) return;
    this.data.metadata = { ...this.data.metadata, ...updates };
    this.scheduleSave();
    this.notifyChange();
  }

  // Get current workspace path
  getWorkspacePath(): string | null {
    return this.workspacePath;
  }

  // Get workspace data
  getData(): WorkspaceData | null {
    return this.data;
  }

  // Check if workspace is loaded
  isLoaded(): boolean {
    return this.data !== null;
  }

  // Search nodes by title or content
  async searchNodes(query: string): Promise<AnyNodeProperties[]> {
    if (!this.data) return [];

    const lowerQuery = query.toLowerCase();
    const results: AnyNodeProperties[] = [];

    for (const node of Object.values(this.data.nodes)) {
      // Check title
      if (node.title.toLowerCase().includes(lowerQuery)) {
        results.push(node);
        continue;
      }

      // Check tags
      if (node.tags.some(t => t.toLowerCase().includes(lowerQuery))) {
        results.push(node);
        continue;
      }

      // Check note content
      if (node.type === 'note') {
        const content = await this.getNoteContent(node.id);
        if (content.toLowerCase().includes(lowerQuery)) {
          results.push(node);
        }
      }
    }

    return results;
  }

  // Get nodes by tag
  getNodesByTag(tag: string): AnyNodeProperties[] {
    if (!this.data) return [];
    return Object.values(this.data.nodes).filter(n => n.tags.includes(tag));
  }

  // Get all unique tags
  getAllTags(): string[] {
    if (!this.data) return [];
    const tags = new Set<string>();
    Object.values(this.data.nodes).forEach(n => n.tags.forEach(t => tags.add(t)));
    return Array.from(tags).sort();
  }

  // Close workspace
  async close(): Promise<void> {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }
    await this.saveWorkspace();
    this.workspacePath = null;
    this.data = null;
    this.onChangeCallbacks.clear();
  }
}

// Singleton instance
export const workspaceManager = new WorkspaceManager();
