import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { Camera } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface SnapshotNodeData {
  nodeType?: 'snapshot';
  title?: string;
  screenshotPath?: string;
  sourceUrl?: string;
  capturedAt?: string;
  waybackUrl?: string;
  archiveUrl?: string;
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
}

type SnapshotNodeProps = NodeProps & {
  data: SnapshotNodeData;
  selected?: boolean;
};

export function SnapshotNode({ data, selected, id }: SnapshotNodeProps) {
  const { setNodes } = useReactFlow();
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;

  const bgColor = data.backgroundColor || '#1e1e1e';

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#a855f7',
    borderWidth: data.borderWidth ?? 1,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<SnapshotNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const openWayback = () => {
    if (data.sourceUrl) {
      window.open(`https://web.archive.org/web/*/${data.sourceUrl}`, '_blank');
    }
  };

  const openArchiveToday = () => {
    if (data.sourceUrl) {
      window.open(`https://archive.today/${data.sourceUrl}`, '_blank');
    }
  };

  const headerBg = data.headerColor || '#252525';

  return (
    <>
      <NodeResizer 
        minWidth={200} 
        minHeight={150} 
        isVisible={selected} 
        lineClassName="border-purple-500" 
        handleClassName="h-3 w-3 bg-purple-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("snapshot-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center justify-between px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <div className="flex items-center gap-1 flex-1">
              <Camera size={12} className="text-purple-400 flex-shrink-0" />
              <input
                type="text"
                className="flex-1 text-xs font-medium text-zinc-300 bg-transparent outline-none truncate nodrag"
                value={data.title || ''}
                onChange={(e) => updateData({ title: e.target.value })}
                placeholder="Snapshot name..."
              />
            </div>
            <div className="flex gap-1">
              <button 
                className="text-[10px] text-purple-400 hover:text-purple-300 px-1"
                onClick={openWayback}
                title="Search Wayback Machine"
              >
                WB
              </button>
              <button 
                className="text-[10px] text-purple-400 hover:text-purple-300 px-1"
                onClick={openArchiveToday}
                title="Search Archive.today"
              >
                AT
              </button>
            </div>
          </div>
        )}
        
        <div className={clsx("node-content p-1 flex-1 min-h-[100px]", !isDragMode && "nodrag")}>
          {data.screenshotPath ? (
            <img 
              src={data.screenshotPath}
              alt={data.title || 'Snapshot'}
              className="w-full h-full object-contain rounded"
              draggable={false}
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-zinc-500 p-4 h-full">
              <Camera size={32} className="text-zinc-400 mb-2" />
              <span className="text-xs text-center">No screenshot.<br/>Add via properties.</span>
            </div>
          )}
        </div>

        {/* Source URL */}
        {data.sourceUrl && (
          <div className="px-2 py-1 text-[10px] text-zinc-500 border-t border-zinc-700 truncate">
            <a href={data.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover:text-purple-400">
              {data.sourceUrl}
            </a>
          </div>
        )}

        {/* Captured timestamp */}
        {data.capturedAt && (
          <div className="px-2 py-1 text-[10px] text-zinc-500 border-t border-zinc-700">
            Captured: {new Date(data.capturedAt).toLocaleString()}
          </div>
        )}
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-purple-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-purple-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-purple-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-purple-500" />
    </>
  );
}
