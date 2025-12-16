import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { openUrl, openPath, revealItemInDir } from '@tauri-apps/plugin-opener';
import { Globe, Folder, FileText, FileCode, Zap } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface ActionNodeData {
  nodeType?: 'action';
  title?: string;
  actionType?: 'command' | 'url' | 'folder' | 'file' | 'script';
  command?: string;
  path?: string;
  url?: string;
  args?: string[];
  workingDir?: string;
  lastExecuted?: string;
  lastResult?: 'success' | 'error' | 'pending';
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
}

type ActionNodeProps = NodeProps & {
  data: ActionNodeData;
  selected?: boolean;
};

export function ActionNode({ data, selected, id }: ActionNodeProps) {
  const { setNodes } = useReactFlow();
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;
  const actionType = data.actionType || 'command';

  const bgColor = data.backgroundColor || '#1e1e1e';

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#ef4444',
    borderWidth: data.borderWidth ?? 2,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<ActionNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const executeAction = async () => {
    try {
      updateData({ lastResult: 'pending' });

      switch (actionType) {
        case 'url':
          if (data.url) {
            await openUrl(data.url);
          }
          break;
        
        case 'folder':
          if (data.path) {
            // Use Tauri opener to reveal folder
            await revealItemInDir(data.path);
          }
          break;
        
        case 'file':
          if (data.path) {
            // Use Tauri opener to open file with default application
            await openPath(data.path);
          }
          break;
        
        case 'command':
        case 'script':
          if (data.command) {
            // Command execution requires shell plugin which isn't available
            // For now, copy to clipboard and notify user
            await navigator.clipboard.writeText(data.command);
            alert(`Command copied to clipboard: ${data.command}`);
          }
          break;
      }

      updateData({ 
        lastExecuted: new Date().toISOString(),
        lastResult: 'success'
      });
    } catch (error) {
      console.error('Action failed:', error);
      updateData({ 
        lastExecuted: new Date().toISOString(),
        lastResult: 'error'
      });
    }
  };

  const getActionIcon = () => {
    const iconClass = "text-red-400 flex-shrink-0";
    switch (actionType) {
      case 'url': return <Globe size={12} className={iconClass} />;
      case 'folder': return <Folder size={12} className={iconClass} />;
      case 'file': return <FileText size={12} className={iconClass} />;
      case 'script': return <FileCode size={12} className={iconClass} />;
      default: return <Zap size={12} className={iconClass} />;
    }
  };

  const headerBg = data.headerColor || '#252525';

  return (
    <>
      <NodeResizer 
        minWidth={180} 
        minHeight={80} 
        isVisible={selected} 
        lineClassName="border-red-500" 
        handleClassName="h-3 w-3 bg-red-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("action-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center justify-between px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <div className="flex items-center gap-1">
              {getActionIcon()}
              <input
                type="text"
                className="flex-1 text-xs font-medium text-zinc-300 bg-transparent outline-none truncate nodrag"
                value={data.title || ''}
                onChange={(e) => updateData({ title: e.target.value })}
                placeholder="Action name..."
              />
            </div>
            <span className={clsx(
              "w-2 h-2 rounded-full",
              data.lastResult === 'success' && "bg-green-500",
              data.lastResult === 'error' && "bg-red-500",
              data.lastResult === 'pending' && "bg-yellow-500 animate-pulse",
              !data.lastResult && "bg-zinc-600"
            )} />
          </div>
        )}
        
        <div className={clsx("node-content p-2 space-y-2", !isDragMode && "nodrag")}>
          {/* Action Type Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-zinc-500">Type:</span>
            <select
              className="flex-1 text-xs bg-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded border border-zinc-700 outline-none"
              value={actionType}
              onChange={(e) => updateData({ actionType: e.target.value as ActionNodeData['actionType'] })}
            >
              <option value="command">Command</option>
              <option value="url">Open URL</option>
              <option value="folder">Open Folder</option>
              <option value="file">Open File</option>
              <option value="script">Run Script</option>
            </select>
          </div>

          {/* Input based on action type */}
          {(actionType === 'command' || actionType === 'script') && (
            <input
              type="text"
              className="w-full text-xs bg-zinc-800 text-zinc-300 font-mono px-2 py-1 rounded border border-zinc-700 outline-none focus:border-red-500"
              value={data.command || ''}
              onChange={(e) => updateData({ command: e.target.value })}
              placeholder={actionType === 'script' ? 'script.py' : 'echo hello'}
            />
          )}

          {actionType === 'url' && (
            <input
              type="url"
              className="w-full text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded border border-zinc-700 outline-none focus:border-red-500"
              value={data.url || ''}
              onChange={(e) => updateData({ url: e.target.value })}
              placeholder="https://..."
            />
          )}

          {(actionType === 'folder' || actionType === 'file') && (
            <input
              type="text"
              className="w-full text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded border border-zinc-700 outline-none focus:border-red-500"
              value={data.path || ''}
              onChange={(e) => updateData({ path: e.target.value })}
              placeholder={actionType === 'folder' ? 'C:\\Users\\...' : 'C:\\path\\to\\file.txt'}
            />
          )}

          {/* Execute Button */}
          <button
            className="w-full text-xs bg-red-600 hover:bg-red-500 text-white py-1.5 rounded font-medium transition-colors flex items-center justify-center gap-1"
            onClick={executeAction}
          >
            <span>▶</span> Execute
          </button>

          {/* Last executed */}
          {data.lastExecuted && (
            <div className="text-[10px] text-zinc-500 text-center">
              Last: {new Date(data.lastExecuted).toLocaleTimeString()}
            </div>
          )}
        </div>
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-red-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-red-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-red-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-red-500" />
    </>
  );
}
