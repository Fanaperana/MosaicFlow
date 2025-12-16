/**
 * AddNodeMenu Component
 * 
 * Dropdown menu for adding different types of nodes.
 * Uses centralized node type configuration.
 */

import { Plus } from 'lucide-react';
import { NodeType } from '../../core/types';
import { 
  getNodeTypesByCategory,
  CATEGORY_LABELS,
  NodeTypeConfig 
} from '../../config/nodeTypes';
import { ToolbarButton } from './ToolbarButton';

export type AddNodeMenuProps = {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onAddNode: (type: NodeType) => void;
};

export function AddNodeMenu({ isOpen, onToggle, onClose, onAddNode }: AddNodeMenuProps) {
  const handleAddNode = (type: NodeType) => {
    onAddNode(type);
    onClose();
  };

  const basicNodes = getNodeTypesByCategory('basic');
  const osintNodes = getNodeTypesByCategory('osint');
  const advancedNodes = getNodeTypesByCategory('advanced');

  return (
    <div className="relative">
      <ToolbarButton onClick={onToggle} title="Add Node">
        <Plus size={18} />
      </ToolbarButton>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={onClose} 
          />
          <div className="absolute top-full left-0 mt-2 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl p-1 min-w-[240px] max-h-[500px] overflow-y-auto z-50">
            <MenuSection 
              label={CATEGORY_LABELS.basic}
              items={basicNodes}
              onSelect={handleAddNode}
            />
            
            <div className="border-t border-zinc-700 my-1" />
            <MenuSection 
              label={CATEGORY_LABELS.osint}
              items={osintNodes}
              onSelect={handleAddNode}
            />
            
            <div className="border-t border-zinc-700 my-1" />
            <MenuSection 
              label={CATEGORY_LABELS.advanced}
              items={advancedNodes}
              onSelect={handleAddNode}
            />
          </div>
        </>
      )}
    </div>
  );
}

type MenuSectionProps = {
  label: string;
  items: NodeTypeConfig[];
  onSelect: (type: NodeType) => void;
};

function MenuSection({ label, items, onSelect }: MenuSectionProps) {
  return (
    <>
      <div className="text-[10px] text-zinc-500 px-3 py-1 uppercase tracking-wider">
        {label}
      </div>
      {items.map((item) => (
        <AddMenuItem 
          key={item.type}
          icon={<item.icon size={16} />}
          label={item.label}
          shortcut={item.shortcut || ''}
          onClick={() => onSelect(item.type)}
        />
      ))}
    </>
  );
}

type AddMenuItemProps = {
  icon: React.ReactNode;
  label: string;
  shortcut: string;
  onClick: () => void;
};

export function AddMenuItem({ icon, label, shortcut, onClick }: AddMenuItemProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-700 rounded-md transition-colors"
    >
      <span className="text-zinc-400">{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      {shortcut && <span className="text-xs text-zinc-500">{shortcut}</span>}
    </button>
  );
}
