// Export utilities for workspace and canvas export

import { toPng, toSvg } from 'html-to-image';
import { save as saveDialog, open as openDialog } from '@tauri-apps/plugin-dialog';
import { writeFile } from '@tauri-apps/plugin-fs';
import { invoke } from '@tauri-apps/api/core';

interface ExportResult {
  success: boolean;
  path: string | null;
  error: string | null;
  files_count: number;
  total_size: number;
}

/**
 * Export the entire workspace to a ZIP file
 * Uses high-performance Rust implementation
 */
export async function exportWorkspaceToZip(workspacePath: string, workspaceName: string): Promise<void> {
  try {
    if (!workspacePath) {
      throw new Error('No workspace path provided');
    }

    // Ask user where to save first
    const savePath = await saveDialog({
      defaultPath: `${workspaceName}.zip`,
      filters: [{
        name: 'ZIP Archive',
        extensions: ['zip']
      }]
    });
    
    if (!savePath) {
      return; // User cancelled
    }

    // Use Rust for high-performance ZIP creation
    console.log('Exporting workspace from:', workspacePath, 'to:', savePath);
    
    // Direct invoke call to ensure we're hitting the Rust backend correctly
    const result = await invoke<ExportResult>('export_workspace_zip', { 
      workspacePath, 
      outputPath: savePath 
    });
    
    if (result.success) {
      console.log(`Workspace exported successfully to: ${result.path}`);
      console.log(`Files: ${result.files_count}, Size: ${(result.total_size / 1024).toFixed(2)} KB`);
    } else {
      throw new Error(result.error || 'Export failed');
    }
  } catch (error) {
    console.error('Failed to export workspace:', error);
    throw error;
  }
}

/**
 * Import a workspace from a ZIP file
 * Extracts the ZIP to a destination folder
 */
export async function importWorkspaceFromZip(): Promise<string | null> {
  try {
    // Ask user to select a ZIP file
    const zipPath = await openDialog({
      title: 'Select Workspace ZIP to Import',
      filters: [{
        name: 'ZIP Archive',
        extensions: ['zip']
      }],
      multiple: false,
      directory: false,
    });
    
    if (!zipPath || typeof zipPath !== 'string') {
      return null; // User cancelled
    }

    // Ask where to extract
    const destPath = await openDialog({
      title: 'Select Destination Folder',
      directory: true,
      multiple: false,
    });
    
    if (!destPath || typeof destPath !== 'string') {
      return null; // User cancelled
    }

    // Extract the ZIP filename without extension to use as folder name
    const zipFileName = zipPath.split(/[/\\]/).pop()?.replace('.zip', '') || 'imported-workspace';
    const finalPath = `${destPath}/${zipFileName}`;
    
    console.log('Importing workspace from:', zipPath, 'to:', finalPath);
    
    // Direct invoke call
    const result = await invoke<ExportResult>('import_workspace_zip', { 
      zipPath, 
      destinationPath: finalPath 
    });
    
    if (result.success) {
      console.log(`Workspace imported successfully to: ${result.path}`);
      console.log(`Files: ${result.files_count}, Size: ${(result.total_size / 1024).toFixed(2)} KB`);
      return finalPath;
    } else {
      throw new Error(result.error || 'Import failed');
    }
  } catch (error) {
    console.error('Failed to import workspace:', error);
    throw error;
  }
}

// CSS for export mode - makes handles appear as small dots
const EXPORT_STYLES = `
  .export-mode .react-flow__handle {
    width: 6px !important;
    height: 6px !important;
    min-width: 6px !important;
    min-height: 6px !important;
    opacity: 0.5 !important;
  }
`;

/**
 * Add export mode styles to make handles smaller
 */
function addExportStyles(): HTMLStyleElement {
  const styleEl = document.createElement('style');
  styleEl.id = 'export-mode-styles';
  styleEl.textContent = EXPORT_STYLES;
  document.head.appendChild(styleEl);
  
  // Add export-mode class to viewport
  const viewport = document.querySelector('.react-flow__viewport');
  viewport?.classList.add('export-mode');
  
  return styleEl;
}

/**
 * Remove export mode styles
 */
function removeExportStyles(styleEl: HTMLStyleElement): void {
  styleEl.remove();
  const viewport = document.querySelector('.react-flow__viewport');
  viewport?.classList.remove('export-mode');
}

/**
 * Export the canvas to PNG
 * Uses html-to-image v1.11.11 (later versions have export bugs)
 * Exports at 4x resolution for high-quality zooming
 */
export async function exportCanvasToPng(
  filename: string = 'canvas-export'
): Promise<void> {
  const styleEl = addExportStyles();
  
  try {
    // Get the ReactFlow viewport element (the one that contains the nodes)
    const viewportEl = document.querySelector('.react-flow__viewport') as HTMLElement;
    if (!viewportEl) {
      removeExportStyles(styleEl);
      throw new Error('ReactFlow viewport not found');
    }

    // Create a high-resolution PNG using the filter option to exclude controls
    // Using pixelRatio 4 for very high resolution (4K equivalent scaling)
    const dataUrl = await toPng(viewportEl, {
      backgroundColor: '#09090b', // zinc-950
      pixelRatio: 4, // 4x resolution for high-quality export - allows zooming in without blur
      filter: (node) => {
        // Exclude controls, minimap, attribution, and panels
        if (node instanceof Element) {
          const classList = node.classList;
          if (classList?.contains('react-flow__controls') ||
              classList?.contains('react-flow__minimap') ||
              classList?.contains('react-flow__attribution') ||
              classList?.contains('react-flow__panel')) {
            return false;
          }
        }
        return true;
      },
    });
    
    // Remove export styles after capturing
    removeExportStyles(styleEl);

    // Ask user where to save
    const savePath = await saveDialog({
      defaultPath: `${filename}.png`,
      filters: [{
        name: 'PNG Image',
        extensions: ['png']
      }]
    });
    
    if (savePath) {
      // Convert data URL to binary
      const base64Data = dataUrl.split(',')[1];
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      await writeFile(savePath, bytes);
      console.log('Canvas exported to PNG:', savePath);
    }
  } catch (error) {
    // Ensure styles are cleaned up even on error
    const existingStyle = document.getElementById('export-mode-styles');
    if (existingStyle) existingStyle.remove();
    const viewport = document.querySelector('.react-flow__viewport');
    viewport?.classList.remove('export-mode');
    
    console.error('Failed to export canvas to PNG:', error);
    throw error;
  }
}

/**
 * Export the canvas to SVG
 * Uses html-to-image v1.11.11 (later versions have export bugs)
 */
export async function exportCanvasToSvg(
  filename: string = 'canvas-export'
): Promise<void> {
  const styleEl = addExportStyles();
  
  try {
    // Get the ReactFlow viewport element
    const viewportEl = document.querySelector('.react-flow__viewport') as HTMLElement;
    if (!viewportEl) {
      removeExportStyles(styleEl);
      throw new Error('ReactFlow viewport not found');
    }

    // Create SVG with filter to exclude controls
    const svgDataUrl = await toSvg(viewportEl, {
      backgroundColor: '#09090b', // zinc-950
      filter: (node) => {
        if (node instanceof Element) {
          const classList = node.classList;
          if (classList?.contains('react-flow__controls') ||
              classList?.contains('react-flow__minimap') ||
              classList?.contains('react-flow__attribution') ||
              classList?.contains('react-flow__panel')) {
            return false;
          }
        }
        return true;
      },
    });
    
    // Remove export styles after capturing
    removeExportStyles(styleEl);

    // Ask user where to save
    const savePath = await saveDialog({
      defaultPath: `${filename}.svg`,
      filters: [{
        name: 'SVG Image',
        extensions: ['svg']
      }]
    });
    
    if (savePath) {
      // Convert data URL to SVG content
      const base64 = svgDataUrl.split(',')[1];
      const svgContent = atob(base64);
      const encoder = new TextEncoder();
      await writeFile(savePath, encoder.encode(svgContent));
      console.log('Canvas exported to SVG:', savePath);
    }
  } catch (error) {
    // Ensure styles are cleaned up even on error
    const existingStyle = document.getElementById('export-mode-styles');
    if (existingStyle) existingStyle.remove();
    const viewport = document.querySelector('.react-flow__viewport');
    viewport?.classList.remove('export-mode');
    
    console.error('Failed to export canvas to SVG:', error);
    throw error;
  }
}

/**
 * Quick export to clipboard as PNG (for easy sharing)
 * Uses 4x resolution for high-quality output
 */
export async function exportCanvasToClipboard(): Promise<void> {
  const styleEl = addExportStyles();
  
  try {
    const viewportEl = document.querySelector('.react-flow__viewport') as HTMLElement;
    if (!viewportEl) {
      removeExportStyles(styleEl);
      throw new Error('ReactFlow viewport not found');
    }

    const dataUrl = await toPng(viewportEl, {
      backgroundColor: '#09090b',
      pixelRatio: 4, // 4x resolution for high-quality clipboard export
      filter: (node) => {
        if (node instanceof Element) {
          const classList = node.classList;
          if (classList?.contains('react-flow__controls') ||
              classList?.contains('react-flow__minimap') ||
              classList?.contains('react-flow__attribution') ||
              classList?.contains('react-flow__panel')) {
            return false;
          }
        }
        return true;
      },
    });
    
    // Remove export styles after capturing
    removeExportStyles(styleEl);

    // Convert to blob and copy to clipboard
    const base64Data = dataUrl.split(',')[1];
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'image/png' });
    
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob })
    ]);
    
    console.log('Canvas copied to clipboard');
  } catch (error) {
    // Ensure styles are cleaned up even on error
    const existingStyle = document.getElementById('export-mode-styles');
    if (existingStyle) existingStyle.remove();
    const viewport = document.querySelector('.react-flow__viewport');
    viewport?.classList.remove('export-mode');
    
    console.error('Failed to copy canvas to clipboard:', error);
    throw error;
  }
}

/**
 * Export visible area only (what's currently in view)
 * Uses 4x resolution for high-quality output
 */
export async function exportVisibleAreaToPng(
  filename: string = 'visible-export'
): Promise<void> {
  try {
    // Get the main react-flow container (visible viewport)
    const reactFlowEl = document.querySelector('.react-flow') as HTMLElement;
    if (!reactFlowEl) {
      throw new Error('ReactFlow container not found');
    }

    const dataUrl = await toPng(reactFlowEl, {
      backgroundColor: '#09090b',
      pixelRatio: 4, // 4x resolution for high-quality export
      filter: (node) => {
        if (node instanceof Element) {
          const classList = node.classList;
          if (classList?.contains('react-flow__controls') ||
              classList?.contains('react-flow__minimap') ||
              classList?.contains('react-flow__attribution') ||
              classList?.contains('react-flow__panel')) {
            return false;
          }
        }
        return true;
      },
    });

    const savePath = await saveDialog({
      defaultPath: `${filename}.png`,
      filters: [{
        name: 'PNG Image',
        extensions: ['png']
      }]
    });
    
    if (savePath) {
      const base64Data = dataUrl.split(',')[1];
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      await writeFile(savePath, bytes);
      console.log('Visible area exported to PNG:', savePath);
    }
  } catch (error) {
    console.error('Failed to export visible area:', error);
    throw error;
  }
}
