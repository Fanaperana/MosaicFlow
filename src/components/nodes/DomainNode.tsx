import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { Globe } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface DomainNodeData {
  nodeType?: 'domain';
  title?: string;
  domain?: string;
  registrar?: string;
  registeredDate?: string;
  expiryDate?: string;
  nameservers?: string[];
  ipAddresses?: string[];
  sslIssuer?: string;
  sslExpiry?: string;
  whoisPrivacy?: boolean;
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
}

type DomainNodeProps = NodeProps & {
  data: DomainNodeData;
  selected?: boolean;
};

export function DomainNode({ data, selected, id }: DomainNodeProps) {
  const { setNodes } = useReactFlow();
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;
  const nameservers = data.nameservers || [];
  const ipAddresses = data.ipAddresses || [];

  const bgColor = data.backgroundColor || '#1e1e1e';

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#8b5cf6',
    borderWidth: data.borderWidth ?? 1,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<DomainNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const lookupWhois = () => {
    if (data.domain) {
      window.open(`https://who.is/whois/${data.domain}`, '_blank');
    }
  };

  const lookupDNS = () => {
    if (data.domain) {
      window.open(`https://dnschecker.org/all-dns-records-of-domain.php?query=${data.domain}`, '_blank');
    }
  };

  const headerBg = data.headerColor || '#252525';

  return (
    <>
      <NodeResizer 
        minWidth={220} 
        minHeight={100} 
        isVisible={selected} 
        lineClassName="border-violet-500" 
        handleClassName="h-3 w-3 bg-violet-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("domain-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center justify-between px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <div className="flex items-center gap-1">
              <Globe size={12} className="text-violet-400 flex-shrink-0" />
              <span className="text-xs font-medium text-zinc-300">Domain</span>
            </div>
            <div className="flex gap-1">
              <button 
                className="text-[10px] text-violet-400 hover:text-violet-300"
                onClick={lookupWhois}
                title="WHOIS Lookup"
              >
                WH
              </button>
              <button 
                className="text-[10px] text-violet-400 hover:text-violet-300"
                onClick={lookupDNS}
                title="DNS Lookup"
              >
                DNS
              </button>
            </div>
          </div>
        )}
        
        <div className={clsx("node-content p-2 space-y-1", !isDragMode && "nodrag")}>
          {/* Domain Name */}
          <input
            type="text"
            className="w-full text-sm font-medium text-violet-400 font-mono bg-transparent outline-none"
            value={data.domain || ''}
            onChange={(e) => updateData({ domain: e.target.value })}
            placeholder="example.com"
          />

          {/* Registration Info */}
          {(data.registrar || data.registeredDate || data.expiryDate) && (
            <div className="text-[10px] text-zinc-400 space-y-0.5 pt-1 border-t border-zinc-700">
              {data.registrar && <div>Registrar: {data.registrar}</div>}
              {data.registeredDate && <div>Registered: {data.registeredDate}</div>}
              {data.expiryDate && <div>Expires: {data.expiryDate}</div>}
              {data.whoisPrivacy && <div className="text-yellow-500">⚠ WHOIS Privacy Enabled</div>}
            </div>
          )}

          {/* IP Addresses */}
          {ipAddresses.length > 0 && (
            <div className="pt-1 border-t border-zinc-700">
              <span className="text-[10px] text-zinc-500">IPs: </span>
              <span className="text-[10px] text-cyan-400 font-mono">
                {ipAddresses.slice(0, 2).join(', ')}
                {ipAddresses.length > 2 && ` +${ipAddresses.length - 2}`}
              </span>
            </div>
          )}

          {/* Nameservers */}
          {nameservers.length > 0 && (
            <div>
              <span className="text-[10px] text-zinc-500">NS: </span>
              <span className="text-[10px] text-zinc-400 font-mono">
                {nameservers.slice(0, 2).join(', ')}
                {nameservers.length > 2 && ` +${nameservers.length - 2}`}
              </span>
            </div>
          )}

          {/* SSL Info */}
          {data.sslIssuer && (
            <div className="text-[10px] text-green-400">
              🔒 SSL: {data.sslIssuer}
            </div>
          )}
        </div>
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-violet-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-violet-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-violet-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-violet-500" />
    </>
  );
}
