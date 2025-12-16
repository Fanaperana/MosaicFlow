import { useState } from 'react';
import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { List } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface LinkItem {
  id: string;
  url: string;
  title?: string;
  status?: 'active' | 'dead' | 'unknown';
}

interface LinkListNodeData {
  nodeType?: 'linklist';
  title?: string;
  links?: LinkItem[];
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
}

type LinkListNodeProps = NodeProps & {
  data: LinkListNodeData;
  selected?: boolean;
};

export function LinkListNode({ data, selected, id }: LinkListNodeProps) {
  const { setNodes } = useReactFlow();
  const [newUrl, setNewUrl] = useState('');
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;
  const links = data.links || [];

  const bgColor = data.backgroundColor || '#1e1e1e';

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#ec4899',
    borderWidth: data.borderWidth ?? 1,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<LinkListNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const addLink = () => {
    if (!newUrl.trim()) return;
    
    const newLink: LinkItem = {
      id: Date.now().toString(),
      url: newUrl.trim(),
      status: 'unknown',
    };
    
    updateData({ links: [...links, newLink] });
    setNewUrl('');
  };

  const removeLink = (linkId: string) => {
    updateData({ links: links.filter(l => l.id !== linkId) });
  };

  const getDomain = (url: string) => {
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return url;
    }
  };

  const headerBg = data.headerColor || '#252525';

  return (
    <>
      <NodeResizer 
        minWidth={200} 
        minHeight={120} 
        isVisible={selected} 
        lineClassName="border-pink-500" 
        handleClassName="h-3 w-3 bg-pink-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("linklist-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center justify-between px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <div className="flex items-center gap-1">
              <List size={12} className="text-pink-400 flex-shrink-0" />
              <input
                type="text"
                className="flex-1 text-xs font-medium text-zinc-300 bg-transparent outline-none truncate nodrag"
                value={data.title || ''}
                onChange={(e) => updateData({ title: e.target.value })}
                placeholder="Link collection..."
              />
            </div>
            <span className="text-[10px] text-zinc-500">{links.length}</span>
          </div>
        )}
        
        <div className={clsx("node-content p-2 space-y-1 max-h-[200px] overflow-y-auto", !isDragMode && "nodrag")}>
          {/* Links list */}
          {links.map((link) => (
            <div 
              key={link.id} 
              className="flex items-center gap-1 group bg-zinc-800/50 rounded px-1.5 py-1"
            >
              <span className={clsx(
                "w-1.5 h-1.5 rounded-full",
                link.status === 'active' && "bg-green-500",
                link.status === 'dead' && "bg-red-500",
                link.status === 'unknown' && "bg-zinc-500"
              )} />
              <a 
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-xs text-zinc-300 hover:text-pink-400 truncate"
                title={link.url}
              >
                {link.title || getDomain(link.url)}
              </a>
              <button
                className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => removeLink(link.id)}
              >
                ×
              </button>
            </div>
          ))}

          {/* Add new link */}
          <div className="flex gap-1 mt-2">
            <input
              type="url"
              className="flex-1 text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded outline-none border border-zinc-700 focus:border-pink-500"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://..."
              onKeyDown={(e) => e.key === 'Enter' && addLink()}
            />
            <button
              className="text-xs bg-pink-600 hover:bg-pink-500 text-white px-2 py-1 rounded"
              onClick={addLink}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-pink-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-pink-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-pink-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-pink-500" />
    </>
  );
}
