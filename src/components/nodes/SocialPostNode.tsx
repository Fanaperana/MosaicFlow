import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { Twitter, Facebook, Instagram, Linkedin, MessageSquare, Send, Smartphone, User, Archive, ExternalLink, Heart, Repeat2, MessageCircle } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface SocialPostNodeData {
  nodeType?: 'socialpost';
  title?: string;
  platform?: 'twitter' | 'facebook' | 'instagram' | 'linkedin' | 'reddit' | 'telegram' | 'other';
  author?: string;
  authorHandle?: string;
  content?: string;
  postUrl?: string;
  postedAt?: string;
  likes?: number;
  shares?: number;
  comments?: number;
  imagePath?: string;
  isArchived?: boolean;
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
}

type SocialPostNodeProps = NodeProps & {
  data: SocialPostNodeData;
  selected?: boolean;
};

export function SocialPostNode({ data, selected, id }: SocialPostNodeProps) {
  const { setNodes } = useReactFlow();
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;
  const platform = data.platform || 'twitter';

  const bgColor = data.backgroundColor || '#1e1e1e';

  const getPlatformColor = () => {
    switch (platform) {
      case 'twitter': return '#1d9bf0';
      case 'facebook': return '#1877f2';
      case 'instagram': return '#e4405f';
      case 'linkedin': return '#0a66c2';
      case 'reddit': return '#ff4500';
      case 'telegram': return '#0088cc';
      default: return '#6b7280';
    }
  };

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || getPlatformColor(),
    borderWidth: data.borderWidth ?? 1,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<SocialPostNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const getPlatformIcon = () => {
    const color = getPlatformColor();
    switch (platform) {
      case 'twitter': return <Twitter size={12} style={{ color }} />;
      case 'facebook': return <Facebook size={12} style={{ color }} />;
      case 'instagram': return <Instagram size={12} style={{ color }} />;
      case 'linkedin': return <Linkedin size={12} style={{ color }} />;
      case 'reddit': return <MessageSquare size={12} style={{ color }} />;
      case 'telegram': return <Send size={12} style={{ color }} />;
      default: return <Smartphone size={12} style={{ color }} />;
    }
  };

  const openPost = () => {
    if (data.postUrl) {
      window.open(data.postUrl, '_blank');
    }
  };

  const formatNumber = (num: number | undefined) => {
    if (!num) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const headerBg = data.headerColor || '#252525';

  return (
    <>
      <NodeResizer 
        minWidth={220} 
        minHeight={120} 
        isVisible={selected} 
        lineClassName="border-sky-500" 
        handleClassName="h-3 w-3 bg-sky-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("socialpost-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center justify-between px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <div className="flex items-center gap-1">
              {getPlatformIcon()}
              <select
                className="text-[10px] bg-zinc-800 text-zinc-300 px-1 rounded border border-zinc-700 outline-none nodrag"
                value={platform}
                onChange={(e) => updateData({ platform: e.target.value as SocialPostNodeData['platform'] })}
              >
                <option value="twitter">Twitter/X</option>
                <option value="facebook">Facebook</option>
                <option value="instagram">Instagram</option>
                <option value="linkedin">LinkedIn</option>
                <option value="reddit">Reddit</option>
                <option value="telegram">Telegram</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="flex items-center gap-1">
              {data.isArchived && (
                <span title="Archived">
                  <Archive size={10} className="text-green-400" />
                </span>
              )}
              {data.postUrl && (
                <button 
                  className="text-xs text-sky-400 hover:text-sky-300"
                  onClick={openPost}
                >
                  <ExternalLink size={12} />
                </button>
              )}
            </div>
          </div>
        )}
        
        <div className={clsx("node-content p-2 space-y-2", !isDragMode && "nodrag")}>
          {/* Author */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center">
              <User size={16} className="text-zinc-400" />
            </div>
            <div className="flex-1">
              <input
                type="text"
                className="w-full text-xs font-medium text-zinc-200 bg-transparent outline-none"
                value={data.author || ''}
                onChange={(e) => updateData({ author: e.target.value })}
                placeholder="Author Name"
              />
              <input
                type="text"
                className="w-full text-[10px] text-zinc-500 bg-transparent outline-none"
                value={data.authorHandle || ''}
                onChange={(e) => updateData({ authorHandle: e.target.value })}
                placeholder="@handle"
              />
            </div>
          </div>

          {/* Content */}
          <div className="text-xs text-zinc-300 line-clamp-3 whitespace-pre-wrap">
            {data.content || 'Post content...'}
          </div>

          {/* Image preview */}
          {data.imagePath && (
            <div className="rounded overflow-hidden bg-zinc-800 aspect-video">
              <img 
                src={data.imagePath} 
                alt="Post media" 
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1 border-t border-zinc-700">
            <div className="flex gap-3">
              <span className="flex items-center gap-0.5"><Heart size={10} /> {formatNumber(data.likes)}</span>
              <span className="flex items-center gap-0.5"><Repeat2 size={10} /> {formatNumber(data.shares)}</span>
              <span className="flex items-center gap-0.5"><MessageCircle size={10} /> {formatNumber(data.comments)}</span>
            </div>
            {data.postedAt && (
              <span>{new Date(data.postedAt).toLocaleDateString()}</span>
            )}
          </div>
        </div>
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-sky-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-sky-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-sky-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-sky-500" />
    </>
  );
}
