/**
 * Rust Commands Service
 * 
 * TypeScript bindings for high-performance Rust commands.
 * These commands are executed natively through Tauri for better performance.
 */

import { invoke } from '@tauri-apps/api/core';

// ==================== Types ====================

export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

export interface WorkspaceSettings {
  autoSave: boolean;
  autoSaveInterval: number;
  snapToGrid: boolean;
  gridSize: number;
  showMinimap: boolean;
}

export interface WorkspaceMetadata {
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  version: string;
  viewport: Viewport;
  settings: WorkspaceSettings;
}

export interface WorkspaceData {
  metadata: WorkspaceMetadata;
  nodes: Record<string, unknown>;
  edges: Record<string, unknown>;
}

export interface HashResult {
  md5: string;
  sha256: string;
  size: number;
}

export interface RustFileInfo {
  name: string;
  path: string;
  is_file: boolean;
  is_dir: boolean;
  size: number;
}

export interface ExportResult {
  success: boolean;
  path: string | null;
  error: string | null;
  files_count: number;
  total_size: number;
}

export interface WorkspaceStats {
  notes_count: number;
  images_count: number;
  properties_count: number;
  exports_count: number;
  total_size: number;
  total_size_mb: number;
}

// ==================== Workspace Commands ====================

/**
 * Create a new workspace with Rust (faster than JS)
 */
export async function createWorkspaceRust(path: string, name: string): Promise<WorkspaceData> {
  return invoke<WorkspaceData>('create_workspace', { path, name });
}

/**
 * Load workspace with Rust
 */
export async function loadWorkspaceRust(path: string): Promise<WorkspaceData> {
  return invoke<WorkspaceData>('load_workspace', { path });
}

/**
 * Save workspace with Rust
 */
export async function saveWorkspaceRust(path: string, data: WorkspaceData): Promise<void> {
  return invoke('save_workspace', { path, data });
}

// ==================== ZIP Export/Import Commands ====================

/**
 * Export entire workspace to ZIP using Rust (much faster than JSZip)
 */
export async function exportWorkspaceZip(workspacePath: string, outputPath: string): Promise<ExportResult> {
  return invoke<ExportResult>('export_workspace_zip', { 
    workspacePath, 
    outputPath 
  });
}

/**
 * Import workspace from ZIP file
 */
export async function importWorkspaceZip(zipPath: string, destinationPath: string): Promise<ExportResult> {
  return invoke<ExportResult>('import_workspace_zip', { 
    zipPath, 
    destinationPath 
  });
}

/**
 * Create ZIP from specific files
 */
export async function createZipFromFiles(files: string[], outputPath: string): Promise<ExportResult> {
  return invoke<ExportResult>('create_zip_from_files', { 
    files, 
    outputPath 
  });
}

// ==================== Hash Commands (OSINT) ====================

/**
 * Calculate file hashes (MD5 + SHA256)
 */
export async function hashFile(path: string): Promise<HashResult> {
  return invoke<HashResult>('hash_file', { path });
}

/**
 * Hash a string with specified algorithm
 */
export async function hashString(input: string, algorithm: 'md5' | 'sha256'): Promise<string> {
  return invoke<string>('hash_string', { input, algorithm });
}

/**
 * Batch hash multiple files
 */
export async function hashFilesBatch(paths: string[]): Promise<Record<string, HashResult>> {
  return invoke<Record<string, HashResult>>('hash_files_batch', { paths });
}

// ==================== File Utilities ====================

/**
 * List directory contents with metadata
 */
export async function listDirectoryRust(path: string): Promise<RustFileInfo[]> {
  return invoke<RustFileInfo[]>('list_directory', { path });
}

/**
 * Fast file copy
 */
export async function copyFileFast(source: string, destination: string): Promise<number> {
  return invoke<number>('copy_file_fast', { source, destination });
}

/**
 * Read file as base64 (for images)
 */
export async function readFileBase64(path: string): Promise<string> {
  return invoke<string>('read_file_base64', { path });
}

/**
 * Get file size without reading content
 */
export async function getFileSize(path: string): Promise<number> {
  return invoke<number>('get_file_size', { path });
}

/**
 * Check if path exists
 */
export async function pathExistsRust(path: string): Promise<boolean> {
  return invoke<boolean>('path_exists', { path });
}

/**
 * Create directory recursively
 */
export async function createDirectoryRust(path: string): Promise<void> {
  return invoke('create_directory', { path });
}

/**
 * Delete file or directory
 */
export async function deletePathRust(path: string, recursive: boolean = false): Promise<void> {
  return invoke('delete_path', { path, recursive });
}

// ==================== JSON Utilities ====================

/**
 * Parse and validate JSON file
 */
export async function parseJsonFile<T = unknown>(path: string): Promise<T> {
  return invoke<T>('parse_json_file', { path });
}

/**
 * Write JSON to file
 */
export async function writeJsonFile(path: string, data: unknown, pretty: boolean = true): Promise<void> {
  return invoke('write_json_file', { path, data, pretty });
}

/**
 * Merge two JSON objects
 */
export async function mergeJson<T = unknown>(base: unknown, overlay: unknown): Promise<T> {
  return invoke<T>('merge_json', { base, overlay });
}

// ==================== Search/Stats ====================

/**
 * Search for pattern in files
 */
export async function searchInFiles(
  directory: string, 
  pattern: string, 
  extensions: string[] = []
): Promise<string[]> {
  return invoke<string[]>('search_in_files', { directory, pattern, extensions });
}

/**
 * Get workspace statistics
 */
export async function getWorkspaceStats(path: string): Promise<WorkspaceStats> {
  return invoke<WorkspaceStats>('get_workspace_stats', { path });
}

// ==================== Helper: Check Rust availability ====================

/**
 * Check if Rust commands are available (running in Tauri)
 */
export function isRustAvailable(): boolean {
  return typeof window !== 'undefined' && '__TAURI__' in window;
}

/**
 * Wrapper that falls back to JS implementation if Rust is not available
 */
export async function withRustFallback<T>(
  rustFn: () => Promise<T>,
  jsFn: () => Promise<T>
): Promise<T> {
  if (isRustAvailable()) {
    try {
      return await rustFn();
    } catch (error) {
      console.warn('Rust command failed, falling back to JS:', error);
      return jsFn();
    }
  }
  return jsFn();
}
