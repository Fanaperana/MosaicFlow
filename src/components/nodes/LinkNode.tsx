import { useState, useEffect } from 'react';
import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { Link, Youtube, Twitter, Linkedin, Github, Facebook, Instagram, FileText, File } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface LinkNodeData {
  nodeType?: 'link';
  title?: string;
  url?: string;
  description?: string;
  thumbnail?: string;
  tags?: string[];
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: string;
  borderRadius?: number;
  showHeader?: boolean;
}

type LinkNodeProps = NodeProps & {
  data: LinkNodeData;
  selected?: boolean;
};

export function LinkNode({ data, selected, id }: LinkNodeProps) {
  const { setNodes } = useReactFlow();
  const [isEditing, setIsEditing] = useState(false);
  const [localUrl, setLocalUrl] = useState(data.url || '');
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;

  useEffect(() => {
    setLocalUrl(data.url || '');
  }, [data.url]);

  const bgColor = data.backgroundColor || '#1e1e1e';
  
  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#333',
    borderWidth: data.borderWidth ?? 1,
    borderStyle: (data.borderStyle as React.CSSProperties['borderStyle']) || 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<LinkNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const handleUrlSubmit = () => {
    updateData({ url: localUrl });
    setIsEditing(false);
  };

  const openLink = () => {
    if (data.url) {
      window.open(data.url, '_blank');
    }
  };

  const getLinkTypeIcon = () => {
    const url = data.url || '';
    const iconClass = "text-purple-400 flex-shrink-0";
    if (url.includes('youtube.com') || url.includes('youtu.be')) return <Youtube size={12} className={iconClass} />;
    if (url.includes('twitter.com') || url.includes('x.com')) return <Twitter size={12} className={iconClass} />;
    if (url.includes('linkedin.com')) return <Linkedin size={12} className={iconClass} />;
    if (url.includes('github.com')) return <Github size={12} className={iconClass} />;
    if (url.includes('facebook.com')) return <Facebook size={12} className={iconClass} />;
    if (url.includes('instagram.com')) return <Instagram size={12} className={iconClass} />;
    if (url.match(/\.(pdf)$/i)) return <FileText size={12} className={iconClass} />;
    if (url.match(/\.(doc|docx)$/i)) return <File size={12} className={iconClass} />;
    return <Link size={12} className={iconClass} />;
  };

  const getDomain = () => {
    try {
      if (!data.url) return 'No URL set';
      const url = new URL(data.url);
      return url.hostname.replace('www.', '');
    } catch {
      return 'Invalid URL';
    }
  };

  const headerBg = data.headerColor || '#252525';

  return (
    <>
      <NodeResizer 
        minWidth={200} 
        minHeight={80} 
        isVisible={selected} 
        lineClassName="border-purple-500" 
        handleClassName="h-3 w-3 bg-purple-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("link-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <span className="mr-1">{getLinkTypeIcon()}</span>
            <input
              type="text"
              className="flex-1 text-xs font-medium text-zinc-300 bg-transparent outline-none truncate nodrag"
              value={data.title || ''}
              onChange={(e) => updateData({ title: e.target.value })}
              placeholder="Link title..."
            />
          </div>
        )}
        
        <div className={clsx("node-content p-2 flex flex-col gap-2", !isDragMode && "nodrag")}>
          {/* Preview thumbnail if available */}
          {data.thumbnail && (
            <div className="aspect-video rounded overflow-hidden bg-zinc-800">
              <img 
                src={data.thumbnail} 
                alt={data.title || 'Preview'}
                className="w-full h-full object-cover"
                draggable={false}
              />
            </div>
          )}
          
          {/* URL input/display */}
          {isEditing ? (
            <div className="flex gap-1">
              <input
                type="url"
                className="flex-1 text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded outline-none border border-zinc-600 focus:border-purple-500"
                value={localUrl}
                onChange={(e) => setLocalUrl(e.target.value)}
                placeholder="https://..."
                autoFocus
                onBlur={handleUrlSubmit}
                onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
              />
            </div>
          ) : (
            <div 
              className="flex items-center gap-2 cursor-pointer group"
              onDoubleClick={() => setIsEditing(true)}
            >
              <span className="text-xs text-zinc-500 truncate flex-1 group-hover:text-zinc-300">
                {getDomain()}
              </span>
              <button 
                className="text-xs text-purple-400 hover:text-purple-300 px-1"
                onClick={openLink}
                title="Open link"
              >
                ↗
              </button>
            </div>
          )}

          {/* Description if available */}
          {data.description && (
            <p className="text-xs text-zinc-400 line-clamp-2">
              {data.description}
            </p>
          )}

          {/* Tags */}
          {data.tags && data.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {data.tags.slice(0, 3).map((tag, i) => (
                <span 
                  key={i} 
                  className="text-[10px] bg-purple-900/30 text-purple-300 px-1.5 py-0.5 rounded"
                >
                  {tag}
                </span>
              ))}
              {data.tags.length > 3 && (
                <span className="text-[10px] text-zinc-500">+{data.tags.length - 3}</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Handles */}
      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-purple-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-purple-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-purple-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-purple-500" />
    </>
  );
}
