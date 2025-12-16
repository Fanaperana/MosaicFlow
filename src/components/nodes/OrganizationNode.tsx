import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { Building2, Landmark, HandHeart, Users, ExternalLink } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface OrganizationNodeData {
  nodeType?: 'organization';
  title?: string;
  name?: string;
  type?: 'company' | 'government' | 'ngo' | 'group' | 'other';
  website?: string;
  industry?: string;
  location?: string;
  employeeCount?: string;
  founded?: string;
  description?: string;
  logoPath?: string;
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
}

type OrganizationNodeProps = NodeProps & {
  data: OrganizationNodeData;
  selected?: boolean;
};

export function OrganizationNode({ data, selected, id }: OrganizationNodeProps) {
  const { setNodes } = useReactFlow();
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;
  const orgType = data.type || 'company';

  const bgColor = data.backgroundColor || '#1e1e1e';

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#3b82f6',
    borderWidth: data.borderWidth ?? 1,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<OrganizationNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const getTypeIcon = (size: number = 12) => {
    const iconClass = "text-blue-400";
    switch (orgType) {
      case 'government': return <Landmark size={size} className={iconClass} />;
      case 'ngo': return <HandHeart size={size} className={iconClass} />;
      case 'group': return <Users size={size} className={iconClass} />;
      case 'company': return <Building2 size={size} className={iconClass} />;
      default: return <Building2 size={size} className={iconClass} />;
    }
  };

  const openWebsite = () => {
    if (data.website) {
      window.open(data.website, '_blank');
    }
  };

  const headerBg = data.headerColor || '#252525';

  return (
    <>
      <NodeResizer 
        minWidth={220} 
        minHeight={120} 
        isVisible={selected} 
        lineClassName="border-blue-500" 
        handleClassName="h-3 w-3 bg-blue-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("organization-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center justify-between px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <div className="flex items-center gap-1">
              {getTypeIcon()}
              <span className="text-xs font-medium text-zinc-300 capitalize">{orgType}</span>
            </div>
            {data.website && (
              <button 
                className="text-xs text-blue-400 hover:text-blue-300"
                onClick={openWebsite}
              >
                <ExternalLink size={12} />
              </button>
            )}
          </div>
        )}
        
        <div className={clsx("node-content p-2 space-y-2", !isDragMode && "nodrag")}>
          {/* Logo and Name */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded bg-zinc-700 flex items-center justify-center overflow-hidden">
              {data.logoPath ? (
                <img src={data.logoPath} alt="" className="w-full h-full object-contain" />
              ) : (
                getTypeIcon(20)
              )}
            </div>
            <div className="flex-1">
              <input
                type="text"
                className="w-full text-sm font-medium text-zinc-200 bg-transparent outline-none"
                value={data.name || ''}
                onChange={(e) => updateData({ name: e.target.value })}
                placeholder="Organization Name"
              />
              {data.industry && (
                <div className="text-[10px] text-zinc-500">{data.industry}</div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-1 text-[10px]">
            {data.location && (
              <div className="text-zinc-400">
                📍 {data.location}
              </div>
            )}
            {data.employeeCount && (
              <div className="text-zinc-400">
                👥 {data.employeeCount}
              </div>
            )}
            {data.founded && (
              <div className="text-zinc-400">
                📅 Est. {data.founded}
              </div>
            )}
          </div>

          {/* Description */}
          {data.description && (
            <div className="text-xs text-zinc-400 line-clamp-2 pt-1 border-t border-zinc-700">
              {data.description}
            </div>
          )}
        </div>
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-blue-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-blue-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-blue-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-blue-500" />
    </>
  );
}
