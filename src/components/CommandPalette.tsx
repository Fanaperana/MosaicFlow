import { useEffect, useCallback } from 'react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from './ui/command';
import {
  FileText,
  Image,
  Link,
  FolderPlus,
  User,
  Building2,
  Globe,
  Hash,
  Key,
  Clock,
  Code,
  Camera,
  List,
  Play,
  Router,
  MessageSquare,
  MapPin,
  Save,
  FolderOpen,
  ZoomIn,
  ZoomOut,
  Maximize,
  LayoutGrid,
  Trash2,
  Copy,
  MousePointer2,
  Hand,
  Move,
} from 'lucide-react';
import { NodeType, InteractionMode } from '../core/types';

type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddNode: (type: NodeType) => void;
  onSave: () => void;
  onOpenWorkspace: () => void;
  onDeleteSelected: () => void;
  onDuplicate: () => void;
  onFitView: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onTidyUp: () => void;
  onInteractionModeChange: (mode: InteractionMode) => void;
  hasSelection: boolean;
  interactionMode: InteractionMode;
};

export function CommandPalette({
  open,
  onOpenChange,
  onAddNode,
  onSave,
  onOpenWorkspace,
  onDeleteSelected,
  onDuplicate,
  onFitView,
  onZoomIn,
  onZoomOut,
  onTidyUp,
  onInteractionModeChange,
  hasSelection,
  interactionMode,
}: CommandPaletteProps) {
  const runCommand = useCallback((command: () => void) => {
    onOpenChange(false);
    command();
  }, [onOpenChange]);

  // Handle keyboard shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === 'Escape') {
        onOpenChange(false);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
      />
      
      {/* Command Dialog */}
      <div className="fixed left-1/2 top-1/3 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2">
        <Command className="rounded-lg border border-zinc-700 shadow-2xl">
          <CommandInput placeholder="Type a command or search..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>

            {/* Mode Commands */}
            <CommandGroup heading="Mode">
              <CommandItem 
                onSelect={() => runCommand(() => onInteractionModeChange('select'))}
                className={interactionMode === 'select' ? 'bg-blue-600/20' : ''}
              >
                <MousePointer2 className="mr-2 h-4 w-4" />
                <span>Select Mode</span>
                <CommandShortcut>V</CommandShortcut>
              </CommandItem>
              <CommandItem 
                onSelect={() => runCommand(() => onInteractionModeChange('pan'))}
                className={interactionMode === 'pan' ? 'bg-blue-600/20' : ''}
              >
                <Hand className="mr-2 h-4 w-4" />
                <span>Pan Mode</span>
                <CommandShortcut>H</CommandShortcut>
              </CommandItem>
              <CommandItem 
                onSelect={() => runCommand(() => onInteractionModeChange('drag'))}
                className={interactionMode === 'drag' ? 'bg-blue-600/20' : ''}
              >
                <Move className="mr-2 h-4 w-4" />
                <span>Drag Mode</span>
                <CommandShortcut>M</CommandShortcut>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            {/* File Commands */}
            <CommandGroup heading="File">
              <CommandItem onSelect={() => runCommand(onOpenWorkspace)}>
                <FolderOpen className="mr-2 h-4 w-4" />
                <span>Open Workspace</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(onSave)}>
                <Save className="mr-2 h-4 w-4" />
                <span>Save</span>
                <CommandShortcut>⌘S</CommandShortcut>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            {/* Add Node Commands */}
            <CommandGroup heading="Add Node">
              <CommandItem onSelect={() => runCommand(() => onAddNode('note'))}>
                <FileText className="mr-2 h-4 w-4" />
                <span>Note</span>
                <CommandShortcut>N</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('image'))}>
                <Image className="mr-2 h-4 w-4" />
                <span>Image</span>
                <CommandShortcut>I</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('link'))}>
                <Link className="mr-2 h-4 w-4" />
                <span>Link</span>
                <CommandShortcut>L</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('group'))}>
                <FolderPlus className="mr-2 h-4 w-4" />
                <span>Group</span>
                <CommandShortcut>G</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('person'))}>
                <User className="mr-2 h-4 w-4" />
                <span>Person</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('organization'))}>
                <Building2 className="mr-2 h-4 w-4" />
                <span>Organization</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('domain'))}>
                <Globe className="mr-2 h-4 w-4" />
                <span>Domain</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('map'))}>
                <MapPin className="mr-2 h-4 w-4" />
                <span>Map Location</span>
                <CommandShortcut>M</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('socialpost'))}>
                <MessageSquare className="mr-2 h-4 w-4" />
                <span>Social Post</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('router'))}>
                <Router className="mr-2 h-4 w-4" />
                <span>Router/Device</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('hash'))}>
                <Hash className="mr-2 h-4 w-4" />
                <span>Hash/IOC</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('credential'))}>
                <Key className="mr-2 h-4 w-4" />
                <span>Credential</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('code'))}>
                <Code className="mr-2 h-4 w-4" />
                <span>Code Snippet</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('timestamp'))}>
                <Clock className="mr-2 h-4 w-4" />
                <span>Timestamp</span>
                <CommandShortcut>T</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('snapshot'))}>
                <Camera className="mr-2 h-4 w-4" />
                <span>Snapshot</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('linklist'))}>
                <List className="mr-2 h-4 w-4" />
                <span>Link List</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => onAddNode('action'))}>
                <Play className="mr-2 h-4 w-4" />
                <span>Action</span>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            {/* Edit Commands */}
            <CommandGroup heading="Edit">
              <CommandItem 
                onSelect={() => runCommand(onDuplicate)}
                disabled={!hasSelection}
              >
                <Copy className="mr-2 h-4 w-4" />
                <span>Duplicate</span>
                <CommandShortcut>⌘D</CommandShortcut>
              </CommandItem>
              <CommandItem 
                onSelect={() => runCommand(onDeleteSelected)}
                disabled={!hasSelection}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Delete</span>
                <CommandShortcut>Del</CommandShortcut>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            {/* View Commands */}
            <CommandGroup heading="View">
              <CommandItem onSelect={() => runCommand(onZoomIn)}>
                <ZoomIn className="mr-2 h-4 w-4" />
                <span>Zoom In</span>
                <CommandShortcut>+</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(onZoomOut)}>
                <ZoomOut className="mr-2 h-4 w-4" />
                <span>Zoom Out</span>
                <CommandShortcut>-</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(onFitView)}>
                <Maximize className="mr-2 h-4 w-4" />
                <span>Fit View</span>
                <CommandShortcut>F</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(onTidyUp)}>
                <LayoutGrid className="mr-2 h-4 w-4" />
                <span>Tidy Up Nodes</span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </div>
    </>
  );
}
