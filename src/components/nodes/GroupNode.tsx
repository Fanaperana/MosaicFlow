import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { Folder } from 'lucide-react';
import clsx from 'clsx';

interface GroupNodeData {
  nodeType?: 'group';
  title?: string;
  description?: string;
  collapsed?: boolean;
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: string;
  borderRadius?: number;
  showHeader?: boolean;
}

type GroupNodeProps = NodeProps & {
  data: GroupNodeData;
  selected?: boolean;
};

export function GroupNode({ data, selected, id }: GroupNodeProps) {
  const { setNodes } = useReactFlow();

  const showHeader = data.showHeader ?? true;

  const updateTitle = (newTitle: string) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, title: newTitle } };
        }
        return n;
      })
    );
  };

  const bgColor = data.backgroundColor || 'rgba(59, 130, 246, 0.1)';
  const bdrColor = data.borderColor || bgColor || '#444';
  const headerBg = data.collapsed ? (data.headerColor || '#333') : 'transparent';

  const nodeStyle: React.CSSProperties = {
    borderColor: bdrColor,
    borderWidth: data.borderWidth ?? 2,
    borderStyle: (data.borderStyle as React.CSSProperties['borderStyle']) || 'dashed',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 12,
    minWidth: 300,
    minHeight: 200,
  };

  const headerStyle: React.CSSProperties = {
    backgroundColor: headerBg,
    borderBottom: data.collapsed ? 'none' : '1px dashed ' + (data.borderColor || '#444'),
  };

  return (
    <>
      <NodeResizer 
        minWidth={200} 
        minHeight={150} 
        isVisible={selected} 
        lineClassName="border-yellow-500" 
        handleClassName="h-3 w-3 bg-yellow-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("group-node relative", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center px-3 py-2 rounded-t-lg" 
            style={headerStyle}
          >
            <Folder size={14} className="text-yellow-400 mr-2 flex-shrink-0" />
            <input
              type="text"
              className="flex-1 text-sm font-semibold text-zinc-200 bg-transparent outline-none nodrag"
              value={data.title || ''}
              onChange={(e) => updateTitle(e.target.value)}
              placeholder="Group name..."
            />
            <button
              className="text-zinc-400 hover:text-white ml-2 text-xs"
              onClick={() => {
                setNodes((nodes) =>
                  nodes.map((n) => {
                    if (n.id === id) {
                      return { ...n, data: { ...n.data, collapsed: !data.collapsed } };
                    }
                    return n;
                  })
                );
              }}
            >
              {data.collapsed ? '▶' : '▼'}
            </button>
          </div>
        )}
        
        {!data.collapsed && (
          <div className="node-content flex-1 p-2 min-h-[100px]">
            {/* Children nodes would be rendered inside by React Flow */}
            {data.description && (
              <p className="text-xs text-zinc-400 italic mb-2">{data.description}</p>
            )}
          </div>
        )}
      </div>

      {/* Handles on all sides */}
      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-yellow-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-yellow-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-yellow-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-yellow-500" />
    </>
  );
}
