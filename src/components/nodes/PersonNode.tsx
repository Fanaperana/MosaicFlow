import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import clsx from 'clsx';

interface PersonNodeData {
  nodeType?: 'person';
  title?: string;
  fullName?: string;
  aliases?: string[];
  email?: string;
  phone?: string;
  socialMedia?: { platform: string; handle: string; url?: string }[];
  avatarPath?: string;
  notes?: string;
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
}

type PersonNodeProps = NodeProps & {
  data: PersonNodeData;
  selected?: boolean;
};

export function PersonNode({ data, selected, id }: PersonNodeProps) {
  const { setNodes } = useReactFlow();

  const showHeader = data.showHeader ?? true;
  const aliases = data.aliases || [];
  const socialMedia = data.socialMedia || [];

  const bgColor = data.backgroundColor || '#1e1e1e';

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#22c55e',
    borderWidth: data.borderWidth ?? 1,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<PersonNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const getSocialIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes('twitter') || p.includes('x')) return '𝕏';
    if (p.includes('facebook')) return '📘';
    if (p.includes('instagram')) return '📸';
    if (p.includes('linkedin')) return '💼';
    if (p.includes('telegram')) return '✈️';
    if (p.includes('discord')) return '🎮';
    if (p.includes('github')) return '🐙';
    if (p.includes('reddit')) return '🤖';
    if (p.includes('tiktok')) return '🎵';
    return '🔗';
  };

  const headerBg = data.headerColor || '#252525';

  return (
    <>
      <NodeResizer 
        minWidth={200} 
        minHeight={120} 
        isVisible={selected} 
        lineClassName="border-green-500" 
        handleClassName="h-3 w-3 bg-green-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("person-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <span className="text-xs mr-1">👤</span>
            <span className="text-xs font-medium text-zinc-300">Person of Interest</span>
          </div>
        )}
        
        <div className="node-content nodrag p-2 space-y-2">
          {/* Avatar and Name */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-zinc-700 flex items-center justify-center overflow-hidden">
              {data.avatarPath ? (
                <img src={data.avatarPath} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-lg">👤</span>
              )}
            </div>
            <div className="flex-1">
              <input
                type="text"
                className="w-full text-sm font-medium text-zinc-200 bg-transparent outline-none"
                value={data.fullName || ''}
                onChange={(e) => updateData({ fullName: e.target.value })}
                placeholder="Full Name"
              />
              {aliases.length > 0 && (
                <div className="text-[10px] text-zinc-500">
                  aka: {aliases.slice(0, 2).join(', ')}
                  {aliases.length > 2 && ` +${aliases.length - 2}`}
                </div>
              )}
            </div>
          </div>

          {/* Contact Info */}
          {(data.email || data.phone) && (
            <div className="space-y-0.5 text-xs">
              {data.email && (
                <div className="flex items-center gap-1 text-zinc-400">
                  <span>📧</span>
                  <span className="truncate">{data.email}</span>
                </div>
              )}
              {data.phone && (
                <div className="flex items-center gap-1 text-zinc-400">
                  <span>📱</span>
                  <span>{data.phone}</span>
                </div>
              )}
            </div>
          )}

          {/* Social Media */}
          {socialMedia.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1 border-t border-zinc-700">
              {socialMedia.slice(0, 5).map((sm, i) => (
                <a
                  key={i}
                  href={sm.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs bg-zinc-800 px-1.5 py-0.5 rounded hover:bg-zinc-700 flex items-center gap-1"
                  title={`${sm.platform}: ${sm.handle}`}
                >
                  <span>{getSocialIcon(sm.platform)}</span>
                  <span className="text-zinc-400 truncate max-w-[60px]">{sm.handle}</span>
                </a>
              ))}
              {socialMedia.length > 5 && (
                <span className="text-[10px] text-zinc-500">+{socialMedia.length - 5}</span>
              )}
            </div>
          )}
        </div>
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-green-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-green-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-green-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-green-500" />
    </>
  );
}
