// Export utilities for workspace and canvas export

import JSZip from 'jszip';
import { toPng, toSvg } from 'html-to-image';
import { 
  readTextFile, 
  readDir, 
  readFile,
  writeFile,
} from '@tauri-apps/plugin-fs';
import { save as saveDialog } from '@tauri-apps/plugin-dialog';
import { join } from '@tauri-apps/api/path';
import { WORKSPACE_STRUCTURE } from './types';

/**
 * Export the entire workspace to a ZIP file
 */
export async function exportWorkspaceToZip(workspacePath: string, workspaceName: string): Promise<void> {
  const zip = new JSZip();
  
  try {
    // Add workspace.json
    const metadataPath = await join(workspacePath, WORKSPACE_STRUCTURE.METADATA_FILE);
    const metadata = await readTextFile(metadataPath);
    zip.file(WORKSPACE_STRUCTURE.METADATA_FILE, metadata);
    
    // Add notes folder
    const notesFolder = zip.folder(WORKSPACE_STRUCTURE.NOTES_FOLDER);
    if (notesFolder) {
      try {
        const notesPath = await join(workspacePath, WORKSPACE_STRUCTURE.NOTES_FOLDER);
        const noteFiles = await readDir(notesPath);
        for (const file of noteFiles) {
          if (file.name && file.isFile) {
            const filePath = await join(notesPath, file.name);
            const content = await readTextFile(filePath);
            notesFolder.file(file.name, content);
          }
        }
      } catch (e) {
        console.log('No notes folder or empty:', e);
      }
    }
    
    // Add images folder (binary files)
    const imagesFolder = zip.folder(WORKSPACE_STRUCTURE.IMAGES_FOLDER);
    if (imagesFolder) {
      try {
        const imagesPath = await join(workspacePath, WORKSPACE_STRUCTURE.IMAGES_FOLDER);
        const imageFiles = await readDir(imagesPath);
        for (const file of imageFiles) {
          if (file.name && file.isFile) {
            const filePath = await join(imagesPath, file.name);
            const content = await readFile(filePath);
            imagesFolder.file(file.name, content);
          }
        }
      } catch (e) {
        console.log('No images folder or empty:', e);
      }
    }
    
    // Add properties folder
    const propsFolder = zip.folder(WORKSPACE_STRUCTURE.PROPERTIES_FOLDER);
    if (propsFolder) {
      try {
        const propsPath = await join(workspacePath, WORKSPACE_STRUCTURE.PROPERTIES_FOLDER);
        const propFiles = await readDir(propsPath);
        for (const file of propFiles) {
          if (file.name && file.isFile) {
            const filePath = await join(propsPath, file.name);
            const content = await readTextFile(filePath);
            propsFolder.file(file.name, content);
          }
        }
      } catch (e) {
        console.log('No properties folder or empty:', e);
      }
    }
    
    // Generate the zip
    const zipContent = await zip.generateAsync({ type: 'uint8array' });
    
    // Ask user where to save
    const savePath = await saveDialog({
      defaultPath: `${workspaceName}.zip`,
      filters: [{
        name: 'ZIP Archive',
        extensions: ['zip']
      }]
    });
    
    if (savePath) {
      await writeFile(savePath, zipContent);
      console.log('Workspace exported successfully to:', savePath);
    }
  } catch (error) {
    console.error('Failed to export workspace:', error);
    throw error;
  }
}

/**
 * Export the canvas to PNG
 */
export async function exportCanvasToPng(
  canvasElement: HTMLElement,
  filename: string = 'canvas-export'
): Promise<void> {
  try {
    // Get the ReactFlow element - try multiple selectors
    const reactFlowEl = canvasElement.querySelector('.react-flow') as HTMLElement 
      || canvasElement.closest('.react-flow') as HTMLElement
      || canvasElement;
    
    if (!reactFlowEl) {
      throw new Error('ReactFlow container not found');
    }

    // Clone the element to avoid modifying the original
    const clone = reactFlowEl.cloneNode(true) as HTMLElement;
    
    // Remove controls, minimap, and attribution from clone
    clone.querySelectorAll('.react-flow__controls, .react-flow__minimap, .react-flow__attribution, .react-flow__panel').forEach(el => el.remove());
    
    // Temporarily append clone to document for rendering
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    clone.style.top = '-9999px';
    document.body.appendChild(clone);

    try {
      // Create a high-quality PNG
      const dataUrl = await toPng(clone, {
        backgroundColor: '#09090b', // zinc-950
        pixelRatio: 2, // 2x resolution for better quality
        width: reactFlowEl.offsetWidth,
        height: reactFlowEl.offsetHeight,
      });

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
    } finally {
      // Clean up clone
      document.body.removeChild(clone);
    }
  } catch (error) {
    console.error('Failed to export canvas to PNG:', error);
    throw error;
  }
}

/**
 * Export the canvas to SVG
 */
export async function exportCanvasToSvg(
  canvasElement: HTMLElement,
  filename: string = 'canvas-export'
): Promise<void> {
  try {
    // Get the ReactFlow element
    const reactFlowEl = canvasElement.querySelector('.react-flow') as HTMLElement 
      || canvasElement.closest('.react-flow') as HTMLElement
      || canvasElement;
    
    if (!reactFlowEl) {
      throw new Error('ReactFlow container not found');
    }

    // Clone the element to avoid modifying the original
    const clone = reactFlowEl.cloneNode(true) as HTMLElement;
    
    // Remove controls, minimap, and attribution from clone
    clone.querySelectorAll('.react-flow__controls, .react-flow__minimap, .react-flow__attribution, .react-flow__panel').forEach(el => el.remove());
    
    // Temporarily append clone to document for rendering
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    clone.style.top = '-9999px';
    document.body.appendChild(clone);

    try {
      // Create SVG
      const svgDataUrl = await toSvg(clone, {
        backgroundColor: '#09090b', // zinc-950
        width: reactFlowEl.offsetWidth,
        height: reactFlowEl.offsetHeight,
      });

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
    } finally {
      // Clean up clone
      document.body.removeChild(clone);
    }
  } catch (error) {
    console.error('Failed to export canvas to SVG:', error);
    throw error;
  }
}

/**
 * Quick export to clipboard as PNG (for easy sharing)
 */
export async function exportCanvasToClipboard(canvasElement: HTMLElement): Promise<void> {
  try {
    const reactFlowEl = canvasElement.querySelector('.react-flow') as HTMLElement 
      || canvasElement.closest('.react-flow') as HTMLElement
      || canvasElement;

    if (!reactFlowEl) {
      throw new Error('ReactFlow container not found');
    }

    // Clone the element
    const clone = reactFlowEl.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('.react-flow__controls, .react-flow__minimap, .react-flow__attribution, .react-flow__panel').forEach(el => el.remove());
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    clone.style.top = '-9999px';
    document.body.appendChild(clone);

    try {
      const dataUrl = await toPng(clone, {
        backgroundColor: '#09090b',
        pixelRatio: 2,
        width: reactFlowEl.offsetWidth,
        height: reactFlowEl.offsetHeight,
      });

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
    } finally {
      document.body.removeChild(clone);
    }
  } catch (error) {
    console.error('Failed to copy canvas to clipboard:', error);
    throw error;
  }
}

/**
 * Export visible area only (what's currently in view)
 */
export async function exportVisibleAreaToPng(
  canvasElement: HTMLElement,
  filename: string = 'visible-export'
): Promise<void> {
  try {
    // Export the entire react-flow container (includes what's visible)
    const reactFlowEl = canvasElement.querySelector('.react-flow') as HTMLElement
      || canvasElement.closest('.react-flow') as HTMLElement
      || canvasElement;
    
    if (!reactFlowEl) {
      throw new Error('ReactFlow container not found');
    }

    // Clone the element
    const clone = reactFlowEl.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('.react-flow__controls, .react-flow__minimap, .react-flow__attribution, .react-flow__panel').forEach(el => el.remove());
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    clone.style.top = '-9999px';
    document.body.appendChild(clone);

    try {
      const dataUrl = await toPng(clone, {
        backgroundColor: '#09090b',
        pixelRatio: 2,
        width: reactFlowEl.offsetWidth,
        height: reactFlowEl.offsetHeight,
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
    } finally {
      document.body.removeChild(clone);
    }
  } catch (error) {
    console.error('Failed to export visible area:', error);
    throw error;
  }
}
