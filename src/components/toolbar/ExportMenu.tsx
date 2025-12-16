/**
 * ExportMenu Component
 * 
 * Dropdown menu for export operations.
 */

import { 
  Download, 
  FileImage, 
  FileArchive, 
  Clipboard, 
  Camera,
  Upload 
} from 'lucide-react';
import { ToolbarButton } from './ToolbarButton';
import { AddMenuItem } from './AddNodeMenu';

export type ExportMenuProps = {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  isExporting: boolean;
  onExportPng: () => void;
  onExportSvg: () => void;
  onExportVisible: () => void;
  onCopyToClipboard: () => void;
  onExportZip: () => void;
  onImportZip: () => void;
};

export function ExportMenu({ 
  isOpen, 
  onToggle, 
  onClose, 
  isExporting,
  onExportPng,
  onExportSvg,
  onExportVisible,
  onCopyToClipboard,
  onExportZip,
  onImportZip,
}: ExportMenuProps) {
  return (
    <div className="relative">
      <ToolbarButton 
        onClick={onToggle} 
        title="Export"
        disabled={isExporting}
      >
        <Download size={18} className={isExporting ? "animate-pulse" : ""} />
      </ToolbarButton>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={onClose} 
          />
          <div className="absolute top-full right-0 mt-2 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl p-1 min-w-[200px] z-50">
            <div className="text-[10px] text-zinc-500 px-3 py-1 uppercase tracking-wider">
              Image Export
            </div>
            <AddMenuItem 
              icon={<FileImage size={16} />} 
              label="Export as PNG" 
              shortcut=""
              onClick={onExportPng}
            />
            <AddMenuItem 
              icon={<FileImage size={16} />} 
              label="Export as SVG" 
              shortcut=""
              onClick={onExportSvg}
            />
            <AddMenuItem 
              icon={<Camera size={16} />} 
              label="Export Visible Area" 
              shortcut=""
              onClick={onExportVisible}
            />
            <AddMenuItem 
              icon={<Clipboard size={16} />} 
              label="Copy to Clipboard" 
              shortcut=""
              onClick={onCopyToClipboard}
            />
            
            <div className="border-t border-zinc-700 my-1" />
            <div className="text-[10px] text-zinc-500 px-3 py-1 uppercase tracking-wider">
              Workspace
            </div>
            <AddMenuItem 
              icon={<FileArchive size={16} />} 
              label="Export as ZIP" 
              shortcut=""
              onClick={onExportZip}
            />
            <AddMenuItem 
              icon={<Upload size={16} />} 
              label="Import from ZIP" 
              shortcut=""
              onClick={onImportZip}
            />
          </div>
        </>
      )}
    </div>
  );
}
