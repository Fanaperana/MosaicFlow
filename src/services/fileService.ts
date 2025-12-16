/**
 * File Service
 * 
 * Handles file system operations through Tauri APIs.
 * Provides a clean abstraction over Tauri's file system plugins.
 */

import { 
  readTextFile, 
  writeTextFile, 
  readDir, 
  mkdir, 
  exists,
  remove,
  readFile,
  writeFile,
} from '@tauri-apps/plugin-fs';
import { join, basename, dirname } from '@tauri-apps/api/path';
import { 
  open as openDialog, 
  save as saveDialog 
} from '@tauri-apps/plugin-dialog';
import { FILE_EXTENSIONS } from '../config/constants';

export interface FileInfo {
  name: string;
  path: string;
  isFile: boolean;
  isDirectory: boolean;
}

/**
 * Read a text file
 */
export async function readText(path: string): Promise<string> {
  return readTextFile(path);
}

/**
 * Write a text file
 */
export async function writeText(path: string, content: string): Promise<void> {
  return writeTextFile(path, content);
}

/**
 * Read a binary file
 */
export async function readBinary(path: string): Promise<Uint8Array> {
  return readFile(path);
}

/**
 * Write a binary file
 */
export async function writeBinary(path: string, content: Uint8Array): Promise<void> {
  return writeFile(path, content);
}

/**
 * List directory contents
 */
export async function listDirectory(path: string): Promise<FileInfo[]> {
  const entries = await readDir(path);
  return entries.map(entry => ({
    name: entry.name || '',
    path: '', // Will be joined later if needed
    isFile: entry.isFile || false,
    isDirectory: entry.isDirectory || false,
  }));
}

/**
 * Create a directory (recursively)
 */
export async function createDirectory(path: string): Promise<void> {
  return mkdir(path, { recursive: true });
}

/**
 * Check if a path exists
 */
export async function pathExists(path: string): Promise<boolean> {
  return exists(path);
}

/**
 * Delete a file or directory
 */
export async function deletePath(path: string, recursive: boolean = false): Promise<void> {
  return remove(path, { recursive });
}

/**
 * Join path segments
 */
export async function joinPath(...segments: string[]): Promise<string> {
  let result = segments[0];
  for (let i = 1; i < segments.length; i++) {
    result = await join(result, segments[i]);
  }
  return result;
}

/**
 * Get the base name of a path
 */
export async function getBasename(path: string): Promise<string> {
  return basename(path);
}

/**
 * Get the directory name of a path
 */
export async function getDirname(path: string): Promise<string> {
  return dirname(path);
}

/**
 * Open a file picker dialog
 */
export interface FilePickerOptions {
  title?: string;
  multiple?: boolean;
  directory?: boolean;
  filters?: Array<{
    name: string;
    extensions: string[];
  }>;
  defaultPath?: string;
}

export async function openFilePicker(options: FilePickerOptions = {}): Promise<string | string[] | null> {
  const result = await openDialog({
    title: options.title,
    multiple: options.multiple,
    directory: options.directory,
    filters: options.filters,
    defaultPath: options.defaultPath,
  });
  return result;
}

/**
 * Open a save dialog
 */
export interface SaveDialogOptions {
  title?: string;
  defaultPath?: string;
  filters?: Array<{
    name: string;
    extensions: string[];
  }>;
}

export async function openSaveDialog(options: SaveDialogOptions = {}): Promise<string | null> {
  return saveDialog({
    title: options.title,
    defaultPath: options.defaultPath,
    filters: options.filters,
  });
}

/**
 * Open a workspace folder picker
 */
export async function pickWorkspaceFolder(): Promise<string | null> {
  const result = await openFilePicker({
    title: 'Select Workspace Folder',
    directory: true,
  });
  return typeof result === 'string' ? result : null;
}

/**
 * Open an image file picker
 */
export async function pickImageFile(): Promise<string | null> {
  const result = await openFilePicker({
    title: 'Select Image',
    filters: [{
      name: 'Images',
      extensions: FILE_EXTENSIONS.image as unknown as string[],
    }],
  });
  return typeof result === 'string' ? result : null;
}

/**
 * Read a JSON file and parse it
 */
export async function readJson<T>(path: string): Promise<T> {
  const content = await readText(path);
  return JSON.parse(content) as T;
}

/**
 * Write a JSON file with pretty formatting
 */
export async function writeJson<T>(path: string, data: T, pretty: boolean = true): Promise<void> {
  const content = pretty 
    ? JSON.stringify(data, null, 2) 
    : JSON.stringify(data);
  await writeText(path, content);
}
