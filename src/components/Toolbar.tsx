/**
 * Toolbar Component
 * 
 * Main toolbar for canvas operations.
 * Composed of smaller, focused sub-components.
 */

import { useState } from 'react';
import { 
  Save, 
  FolderOpen, 
  Trash2, 
  Copy, 
  ZoomIn,
  ZoomOut,
  Maximize,
  FileText,
  Image,
  Link,
  MousePointer2,
  Hand,
  Move,
  LayoutGrid,
  Command,
} from 'lucide-react';
import { TooltipProvider } from './ui/tooltip';
import { ToolbarButton, AddNodeMenu, ExportMenu } from './toolbar/index';
import { NodeType, InteractionMode } from '../core/types';
import { useWorkspace } from '../core/WorkspaceContext';
import { 
  exportWorkspaceToZip, 
  exportCanvasToPng, 
  exportCanvasToSvg,
  exportCanvasToClipboard,
  exportVisibleAreaToPng,
  importWorkspaceFromZip 
} from '../core/exportUtils';

export type ToolbarProps = {
  currentPath: string | null;
  onAddNode: (type: NodeType) => void;
  onSave: () => void;
  onDeleteSelected: () => void;
  onDuplicate: () => void;
  onFitView: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onTidyUp: () => void;
  hasSelection: boolean;
  interactionMode: InteractionMode;
  onInteractionModeChange: (mode: InteractionMode) => void;
  onOpenCommandPalette: () => void;
};

export function Toolbar({
  currentPath,
  onAddNode,
  onSave,
  onDeleteSelected,
  onDuplicate,
  onFitView,
  onZoomIn,
  onZoomOut,
  onTidyUp,
  hasSelection,
  interactionMode,
  onInteractionModeChange,
  onOpenCommandPalette,
}: ToolbarProps) {
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { openWorkspace, openWorkspaceFromPath } = useWorkspace();

  // Get workspace name from path
  const getWorkspaceName = () => {
    if (currentPath) {
      return currentPath.split(/[/\\]/).pop() || 'workspace';
    }
    return 'workspace';
  };

  // Export handlers
  const handleExportZip = async () => {
    if (!currentPath) {
      alert('Please save your workspace first before exporting.');
      return;
    }
    setIsExporting(true);
    setShowExportMenu(false);
    try {
      await exportWorkspaceToZip(currentPath, getWorkspaceName());
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export workspace. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPng = async () => {
    setShowExportMenu(false);
    setIsExporting(true);
    try {
      await exportCanvasToPng(getWorkspaceName());
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export to PNG. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportSvg = async () => {
    setShowExportMenu(false);
    setIsExporting(true);
    try {
      await exportCanvasToSvg(getWorkspaceName());
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export to SVG. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyToClipboard = async () => {
    setShowExportMenu(false);
    setIsExporting(true);
    try {
      await exportCanvasToClipboard();
      alert('Canvas copied to clipboard!');
    } catch (err) {
      console.error('Copy failed:', err);
      alert('Failed to copy to clipboard. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportVisible = async () => {
    setShowExportMenu(false);
    setIsExporting(true);
    try {
      await exportVisibleAreaToPng(`${getWorkspaceName()}-view`);
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export visible area. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportZip = async () => {
    setShowExportMenu(false);
    setIsExporting(true);
    try {
      const importedPath = await importWorkspaceFromZip();
      if (importedPath) {
        // Open the imported workspace
        await openWorkspaceFromPath(importedPath);
        alert('Workspace imported successfully!');
      }
    } catch (err) {
      console.error('Import failed:', err);
      alert('Failed to import workspace. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 p-1.5 bg-zinc-900/95 backdrop-blur-sm rounded-lg border border-zinc-700/50 shadow-xl">
        {/* Command Palette */}
        <div className="flex items-center pr-2 border-r border-zinc-700">
          <ToolbarButton 
            onClick={onOpenCommandPalette} 
            title="Command Palette (⌘K)"
          >
            <Command size={18} />
          </ToolbarButton>
        </div>

        {/* Interaction Mode */}
        <div className="flex items-center gap-0.5 pr-2 border-r border-zinc-700">
          <ToolbarButton 
            onClick={() => onInteractionModeChange('select')} 
            title="Select Mode (V)"
            active={interactionMode === 'select'}
          >
            <MousePointer2 size={18} />
          </ToolbarButton>
          <ToolbarButton 
            onClick={() => onInteractionModeChange('pan')} 
            title="Pan Mode (H)"
            active={interactionMode === 'pan'}
          >
            <Hand size={18} />
          </ToolbarButton>
          <ToolbarButton 
            onClick={() => onInteractionModeChange('drag')} 
            title="Move Mode (M)"
            active={interactionMode === 'drag'}
          >
            <Move size={18} />
          </ToolbarButton>
        </div>

        {/* File Operations */}
        <div className="flex items-center gap-1 px-2 border-r border-zinc-700">
          <ToolbarButton onClick={openWorkspace} title="Open Workspace">
            <FolderOpen size={18} />
          </ToolbarButton>
          <ToolbarButton onClick={onSave} title="Save (Ctrl+S)">
            <Save size={18} className={currentPath ? "text-green-500" : ""} />
          </ToolbarButton>
        </div>

        {/* Create - with dropdown */}
        <div className="flex items-center gap-1 px-2 border-r border-zinc-700">
          <AddNodeMenu 
            isOpen={showAddMenu}
            onToggle={() => setShowAddMenu(!showAddMenu)}
            onClose={() => setShowAddMenu(false)}
            onAddNode={onAddNode}
          />
          
          {/* Quick add buttons */}
          <ToolbarButton onClick={() => onAddNode('note')} title="Add Note (N)">
            <FileText size={16} />
          </ToolbarButton>
          <ToolbarButton onClick={() => onAddNode('image')} title="Add Image (I)">
            <Image size={16} />
          </ToolbarButton>
          <ToolbarButton onClick={() => onAddNode('link')} title="Add Link (L)">
            <Link size={16} />
          </ToolbarButton>
        </div>

        {/* Edit Operations */}
        <div className="flex items-center gap-1 px-2 border-r border-zinc-700">
          <ToolbarButton 
            onClick={onDuplicate} 
            title="Duplicate (Ctrl+D)"
            disabled={!hasSelection}
          >
            <Copy size={18} />
          </ToolbarButton>
          <ToolbarButton 
            onClick={onDeleteSelected} 
            title="Delete (Del)"
            disabled={!hasSelection}
            variant="danger"
          >
            <Trash2 size={18} />
          </ToolbarButton>
        </div>

        {/* View Operations */}
        <div className="flex items-center gap-1 px-2 border-r border-zinc-700">
          <ToolbarButton onClick={onZoomOut} title="Zoom Out (-)">
            <ZoomOut size={18} />
          </ToolbarButton>
          <ToolbarButton onClick={onZoomIn} title="Zoom In (+)">
            <ZoomIn size={18} />
          </ToolbarButton>
          <ToolbarButton onClick={onFitView} title="Fit View (F)">
            <Maximize size={18} />
          </ToolbarButton>
          <ToolbarButton onClick={onTidyUp} title="Tidy Up Nodes">
            <LayoutGrid size={18} />
          </ToolbarButton>
        </div>

        {/* Export Operations */}
        <div className="flex items-center gap-1 pl-2">
          <ExportMenu 
            isOpen={showExportMenu}
            onToggle={() => setShowExportMenu(!showExportMenu)}
            onClose={() => setShowExportMenu(false)}
            isExporting={isExporting}
            onExportPng={handleExportPng}
            onExportSvg={handleExportSvg}
            onExportVisible={handleExportVisible}
            onCopyToClipboard={handleCopyToClipboard}
            onExportZip={handleExportZip}
            onImportZip={handleImportZip}
          />
        </div>

        {/* Workspace Path Indicator */}
        {currentPath && (
          <div className="ml-2 pl-2 border-l border-zinc-700 max-w-[200px]">
            <span className="text-xs text-zinc-500 truncate block" title={currentPath}>
              {currentPath.split(/[/\\]/).pop()}
            </span>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
