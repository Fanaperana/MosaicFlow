import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { Key, User, Mail, Lock, Folder, Calendar, Check } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface CredentialNodeData {
  nodeType?: 'credential';
  title?: string;
  username?: string;
  email?: string;
  passwordHash?: string;
  hashType?: string;
  source?: string;
  breachDate?: string;
  isVerified?: boolean;
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
}

type CredentialNodeProps = NodeProps & {
  data: CredentialNodeData;
  selected?: boolean;
};

export function CredentialNode({ data, selected, id }: CredentialNodeProps) {
  const { setNodes } = useReactFlow();
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;

  const bgColor = data.backgroundColor || '#1e1e1e';

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#f43f5e',
    borderWidth: data.borderWidth ?? 1,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<CredentialNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const checkHIBP = () => {
    if (data.email) {
      window.open(`https://haveibeenpwned.com/account/${data.email}`, '_blank');
    }
  };

  const headerBg = data.headerColor || '#252525';

  return (
    <>
      <NodeResizer 
        minWidth={200} 
        minHeight={80} 
        isVisible={selected} 
        lineClassName="border-rose-500" 
        handleClassName="h-3 w-3 bg-rose-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("credential-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center justify-between px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <div className="flex items-center gap-1">
              <Key size={12} className="text-rose-400 flex-shrink-0" />
              <span className="text-xs font-medium text-zinc-300">Credential</span>
              {data.isVerified && (
                <span title="Verified">
                  <Check size={10} className="text-green-400" />
                </span>
              )}
            </div>
            {data.email && (
              <button 
                className="text-[10px] text-rose-400 hover:text-rose-300"
                onClick={checkHIBP}
                title="Check Have I Been Pwned"
              >
                HIBP
              </button>
            )}
          </div>
        )}
        
        <div className={clsx("node-content p-2 space-y-1", !isDragMode && "nodrag")}>
          {/* Username */}
          <div className="flex items-center gap-1">
            <User size={10} className="text-zinc-500 flex-shrink-0" />
            <input
              type="text"
              className="flex-1 text-xs bg-zinc-800/50 text-zinc-300 px-1.5 py-0.5 rounded outline-none border border-zinc-700 focus:border-rose-500"
              value={data.username || ''}
              onChange={(e) => updateData({ username: e.target.value })}
              placeholder="Username"
            />
          </div>

          {/* Email */}
          <div className="flex items-center gap-1">
            <Mail size={10} className="text-zinc-500 flex-shrink-0" />
            <input
              type="email"
              className="flex-1 text-xs bg-zinc-800/50 text-zinc-300 px-1.5 py-0.5 rounded outline-none border border-zinc-700 focus:border-rose-500"
              value={data.email || ''}
              onChange={(e) => updateData({ email: e.target.value })}
              placeholder="email@example.com"
            />
          </div>

          {/* Password Hash */}
          {data.passwordHash && (
            <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-500 truncate pt-1 border-t border-zinc-700">
              <Lock size={10} className="flex-shrink-0" /> {data.hashType || 'Hash'}: {data.passwordHash.substring(0, 20)}...
            </div>
          )}

          {/* Source & Date */}
          {(data.source || data.breachDate) && (
            <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1 border-t border-zinc-700">
              {data.source && <span className="flex items-center gap-0.5"><Folder size={10} /> {data.source}</span>}
              {data.breachDate && <span className="flex items-center gap-0.5"><Calendar size={10} /> {data.breachDate}</span>}
            </div>
          )}
        </div>
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-rose-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-rose-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-rose-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-rose-500" />
    </>
  );
}
