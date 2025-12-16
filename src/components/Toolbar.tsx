import { 
  Plus, 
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
  FolderPlus,
  MapPin,
  Clock,
  Router,
  Camera,
  List,
  Code,
  Play,
  User,
  Building2,
  Globe,
  Hash,
  Key,
  MessageSquare,
  Download,
  FileImage,
  FileArchive,
  Clipboard,
  MousePointer2,
  Hand,
  Move,
  LayoutGrid,
  Command,
} from 'lucide-react';
import clsx from 'clsx';
import { useState } from 'react';
import { NodeType, InteractionMode } from '../core/types';
import { useWorkspace } from '../core/WorkspaceContext';
import { 
  exportWorkspaceToZip, 
  exportCanvasToPng, 
  exportCanvasToSvg,
  exportCanvasToClipboard,
  exportVisibleAreaToPng 
} from '../core/exportUtils';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from './ui/tooltip';

type ToolbarProps = {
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
  const { openWorkspace } = useWorkspace();

  const handleAddNode = (type: NodeType) => {
    onAddNode(type);
    setShowAddMenu(false);
  };

  // Export handlers
  const getWorkspaceName = () => {
    if (currentPath) {
      return currentPath.split(/[/\\]/).pop() || 'workspace';
    }
    return 'workspace';
  };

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
      // Show a brief success message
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
      <div className="relative flex items-center gap-1 px-2 border-r border-zinc-700">
        <ToolbarButton 
          onClick={() => setShowAddMenu(!showAddMenu)} 
          title="Add Node"
        >
          <Plus size={18} />
        </ToolbarButton>

        {showAddMenu && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setShowAddMenu(false)} 
            />
            <div className="absolute top-full left-0 mt-2 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl p-1 min-w-[240px] max-h-[500px] overflow-y-auto z-50">
              <div className="text-[10px] text-zinc-500 px-3 py-1 uppercase tracking-wider">Basic</div>
              <AddMenuItem 
                icon={<FileText size={16} />} 
                label="Note" 
                shortcut="N"
                onClick={() => handleAddNode('note')}
              />
              <AddMenuItem 
                icon={<Image size={16} />} 
                label="Image" 
                shortcut="I"
                onClick={() => handleAddNode('image')}
              />
              <AddMenuItem 
                icon={<Link size={16} />} 
                label="Link" 
                shortcut="L"
                onClick={() => handleAddNode('link')}
              />
              <AddMenuItem 
                icon={<FolderPlus size={16} />} 
                label="Group" 
                shortcut="G"
                onClick={() => handleAddNode('group')}
              />
              
              <div className="border-t border-zinc-700 my-1" />
              <div className="text-[10px] text-zinc-500 px-3 py-1 uppercase tracking-wider">Research</div>
              <AddMenuItem 
                icon={<User size={16} />} 
                label="Person" 
                shortcut=""
                onClick={() => handleAddNode('person')}
              />
              <AddMenuItem 
                icon={<Building2 size={16} />} 
                label="Organization" 
                shortcut=""
                onClick={() => handleAddNode('organization')}
              />
              <AddMenuItem 
                icon={<MapPin size={16} />} 
                label="Map Location" 
                shortcut="M"
                onClick={() => handleAddNode('map')}
              />
              <AddMenuItem 
                icon={<Globe size={16} />} 
                label="Domain" 
                shortcut=""
                onClick={() => handleAddNode('domain')}
              />
              <AddMenuItem 
                icon={<MessageSquare size={16} />} 
                label="Social Post" 
                shortcut=""
                onClick={() => handleAddNode('socialpost')}
              />
              
              <div className="border-t border-zinc-700 my-1" />
              <div className="text-[10px] text-zinc-500 px-3 py-1 uppercase tracking-wider">Technical</div>
              <AddMenuItem 
                icon={<Router size={16} />} 
                label="Router/Device" 
                shortcut=""
                onClick={() => handleAddNode('router')}
              />
              <AddMenuItem 
                icon={<Hash size={16} />} 
                label="Hash/IOC" 
                shortcut=""
                onClick={() => handleAddNode('hash')}
              />
              <AddMenuItem 
                icon={<Key size={16} />} 
                label="Credential" 
                shortcut=""
                onClick={() => handleAddNode('credential')}
              />
              <AddMenuItem 
                icon={<Code size={16} />} 
                label="Code Snippet" 
                shortcut=""
                onClick={() => handleAddNode('code')}
              />
              
              <div className="border-t border-zinc-700 my-1" />
              <div className="text-[10px] text-zinc-500 px-3 py-1 uppercase tracking-wider">Evidence</div>
              <AddMenuItem 
                icon={<Clock size={16} />} 
                label="Timestamp" 
                shortcut="T"
                onClick={() => handleAddNode('timestamp')}
              />
              <AddMenuItem 
                icon={<Camera size={16} />} 
                label="Snapshot" 
                shortcut=""
                onClick={() => handleAddNode('snapshot')}
              />
              <AddMenuItem 
                icon={<List size={16} />} 
                label="Link List" 
                shortcut=""
                onClick={() => handleAddNode('linklist')}
              />
              <AddMenuItem 
                icon={<Play size={16} />} 
                label="Action" 
                shortcut=""
                onClick={() => handleAddNode('action')}
              />
            </div>
          </>
        )}
        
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
      <div className="relative flex items-center gap-1 pl-2">
        <ToolbarButton 
          onClick={() => setShowExportMenu(!showExportMenu)} 
          title="Export"
          disabled={isExporting}
        >
          <Download size={18} className={isExporting ? "animate-pulse" : ""} />
        </ToolbarButton>

        {showExportMenu && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setShowExportMenu(false)} 
            />
            <div className="absolute top-full right-0 mt-2 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl p-1 min-w-[200px] z-50">
              <div className="text-[10px] text-zinc-500 px-3 py-1 uppercase tracking-wider">Image Export</div>
              <AddMenuItem 
                icon={<FileImage size={16} />} 
                label="Export as PNG" 
                shortcut=""
                onClick={handleExportPng}
              />
              <AddMenuItem 
                icon={<FileImage size={16} />} 
                label="Export as SVG" 
                shortcut=""
                onClick={handleExportSvg}
              />
              <AddMenuItem 
                icon={<Camera size={16} />} 
                label="Export Visible Area" 
                shortcut=""
                onClick={handleExportVisible}
              />
              <AddMenuItem 
                icon={<Clipboard size={16} />} 
                label="Copy to Clipboard" 
                shortcut=""
                onClick={handleCopyToClipboard}
              />
              
              <div className="border-t border-zinc-700 my-1" />
              <div className="text-[10px] text-zinc-500 px-3 py-1 uppercase tracking-wider">Workspace</div>
              <AddMenuItem 
                icon={<FileArchive size={16} />} 
                label="Export as ZIP" 
                shortcut=""
                onClick={handleExportZip}
              />
            </div>
          </>
        )}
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

type ToolbarButtonProps = {
  onClick: () => void;
  title: string;
  children: React.ReactNode;
  disabled?: boolean;
  variant?: 'default' | 'danger';
  active?: boolean;
};

function ToolbarButton({ onClick, title, children, disabled, variant = 'default', active }: ToolbarButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={onClick}
          disabled={disabled}
          className={clsx(
            "p-2 rounded-md transition-colors",
            disabled && "opacity-40 cursor-not-allowed",
            active && "bg-blue-600/30 text-blue-400",
            !disabled && !active && variant === 'default' && "text-zinc-400 hover:text-white hover:bg-zinc-700/50",
            !disabled && !active && variant === 'danger' && "text-zinc-400 hover:text-red-400 hover:bg-red-900/30"
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs">
        {title}
      </TooltipContent>
    </Tooltip>
  );
}

type AddMenuItemProps = {
  icon: React.ReactNode;
  label: string;
  shortcut: string;
  onClick: () => void;
};

function AddMenuItem({ icon, label, shortcut, onClick }: AddMenuItemProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-700 rounded-md transition-colors"
    >
      <span className="text-zinc-400">{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      <span className="text-xs text-zinc-500">{shortcut}</span>
    </button>
  );
}
