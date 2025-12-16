import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { Globe } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface RouterNodeData {
  nodeType?: 'router';
  title?: string;
  ipAddress?: string;
  macAddress?: string;
  hostname?: string;
  vendor?: string;
  ports?: { port: number; service: string; status: 'open' | 'closed' | 'filtered' }[];
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
}

type RouterNodeProps = NodeProps & {
  data: RouterNodeData;
  selected?: boolean;
};

export function RouterNode({ data, selected, id }: RouterNodeProps) {
  const { setNodes } = useReactFlow();
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;

  const bgColor = data.backgroundColor || '#1e1e1e';

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#06b6d4',
    borderWidth: data.borderWidth ?? 1,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<RouterNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const headerBg = data.headerColor || '#252525';

  return (
    <>
      <NodeResizer 
        minWidth={200} 
        minHeight={100} 
        isVisible={selected} 
        lineClassName="border-cyan-500" 
        handleClassName="h-3 w-3 bg-cyan-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("router-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <Globe size={12} className="text-cyan-400 mr-1 flex-shrink-0" />
            <input
              type="text"
              className="flex-1 text-xs font-medium text-zinc-300 bg-transparent outline-none truncate nodrag"
              value={data.title || ''}
              onChange={(e) => updateData({ title: e.target.value })}
              placeholder="Device name..."
            />
          </div>
        )}
        
        <div className={clsx("node-content p-2 space-y-1", !isDragMode && "nodrag")}>
          {/* IP Address */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-zinc-500 w-8">IP:</span>
            <input
              type="text"
              className="flex-1 text-xs bg-zinc-800 text-cyan-400 font-mono px-1.5 py-0.5 rounded outline-none border border-zinc-700 focus:border-cyan-500"
              value={data.ipAddress || ''}
              onChange={(e) => updateData({ ipAddress: e.target.value })}
              placeholder="192.168.1.1"
            />
          </div>

          {/* MAC Address */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-zinc-500 w-8">MAC:</span>
            <input
              type="text"
              className="flex-1 text-xs bg-zinc-800 text-zinc-300 font-mono px-1.5 py-0.5 rounded outline-none border border-zinc-700 focus:border-cyan-500"
              value={data.macAddress || ''}
              onChange={(e) => updateData({ macAddress: e.target.value })}
              placeholder="00:1A:2B:3C:4D:5E"
            />
          </div>

          {/* Hostname */}
          {data.hostname && (
            <div className="text-[10px] text-zinc-400">
              Host: <span className="text-zinc-300">{data.hostname}</span>
            </div>
          )}

          {/* Vendor */}
          {data.vendor && (
            <div className="text-[10px] text-zinc-400">
              Vendor: <span className="text-zinc-300">{data.vendor}</span>
            </div>
          )}

          {/* Open Ports */}
          {data.ports && data.ports.length > 0 && (
            <div className="mt-1 pt-1 border-t border-zinc-700">
              <span className="text-[10px] text-zinc-500">Ports:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {data.ports.slice(0, 6).map((p, i) => (
                  <span 
                    key={i} 
                    className={clsx(
                      "text-[10px] px-1.5 py-0.5 rounded font-mono",
                      p.status === 'open' && "bg-green-900/30 text-green-400",
                      p.status === 'closed' && "bg-red-900/30 text-red-400",
                      p.status === 'filtered' && "bg-yellow-900/30 text-yellow-400"
                    )}
                    title={p.service}
                  >
                    {p.port}
                  </span>
                ))}
                {data.ports.length > 6 && (
                  <span className="text-[10px] text-zinc-500">+{data.ports.length - 6}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-cyan-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-cyan-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-cyan-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-cyan-500" />
    </>
  );
}
