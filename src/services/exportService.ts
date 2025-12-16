/**
 * Export Service
 * 
 * Handles canvas and workspace export operations.
 * Provides PNG, SVG, and ZIP export functionality.
 * ZIP operations now use high-performance Rust implementation.
 */

// Re-export functions from core for backward compatibility
export { 
  exportWorkspaceToZip,
  exportCanvasToPng,
  exportCanvasToSvg,
  exportCanvasToClipboard,
  exportVisibleAreaToPng,
  importWorkspaceFromZip,
} from '../core/exportUtils';

/**
 * Export data as a downloadable file in the browser
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Convert a data URL to a Blob
 */
export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const binary = atob(base64);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }
  return new Blob([array], { type: mime });
}

/**
 * Copy an image data URL to clipboard
 */
export async function copyImageToClipboard(dataUrl: string): Promise<void> {
  const blob = dataUrlToBlob(dataUrl);
  await navigator.clipboard.write([
    new ClipboardItem({ [blob.type]: blob })
  ]);
}

/**
 * Create a ZIP archive from files using Rust
 * Note: This requires a save dialog in the Tauri context
 */
export interface ZipFile {
  path: string;
  content: string | Uint8Array;
}

// Re-export the Rust-based ZIP creation
export { createZipFromFiles as createZipArchive } from './rustCommands';

/**
 * Export options for canvas exports
 */
export interface CanvasExportOptions {
  scale?: number;
  backgroundColor?: string;
  quality?: number;
  filter?: (node: HTMLElement) => boolean;
}

/**
 * Get default canvas export options
 */
export function getDefaultExportOptions(format: 'png' | 'svg'): CanvasExportOptions {
  return {
    scale: format === 'png' ? 4 : 1, // 4x for PNG, 1x for SVG
    backgroundColor: '#18181b', // zinc-900
    quality: 1,
    filter: (node: HTMLElement) => {
      // Filter out controls and minimap
      const className = node.className?.toString() || '';
      if (
        className.includes('react-flow__controls') ||
        className.includes('react-flow__minimap') ||
        className.includes('react-flow__panel')
      ) {
        return false;
      }
      return true;
    },
  };
}

/**
 * Generate a timestamp-based filename
 */
export function generateExportFilename(baseName: string, extension: string): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return `${baseName}-${timestamp}.${extension}`;
}
