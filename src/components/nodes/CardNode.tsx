import { useState, useRef, useEffect } from 'react';
import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import ReactMarkdown from 'react-markdown';
import clsx from 'clsx';
import { NodeData } from '../../types';
import { useInteractionMode } from '../../core/InteractionModeContext';

type CardNodeProps = NodeProps & {
  data: NodeData;
  selected?: boolean;
};

export function CardNode({ data, selected, id }: CardNodeProps) {
  const [localContent, setLocalContent] = useState(data.content || '');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { setNodes } = useReactFlow();
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;
  const viewMode = data.viewMode ?? 'preview';
  const isEditing = viewMode === 'markdown';

  useEffect(() => {
    setLocalContent(data.content || '');
  }, [data.content]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing]);

  const updateContent = (newContent: string) => {
    setLocalContent(newContent);
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, content: newContent } };
        }
        return n;
      })
    );
  };

  const nodeStyle = {
    borderColor: data.borderColor || data.color || '#333',
    borderWidth: data.borderWidth ?? 1,
    backgroundColor: data.color || '#1e1e1e',
  };

  return (
    <>
      <NodeResizer 
        minWidth={200} 
        minHeight={100} 
        isVisible={selected} 
        lineClassName="border-blue-500" 
        handleClassName="h-3 w-3 bg-blue-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("card-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="card-header" 
            style={{ backgroundColor: data.color ? `${data.color}` : '#252525' }}
          >
            <span className="text-xs font-medium text-zinc-300 truncate">
              {data.title || 'Note'}
            </span>
          </div>
        )}
        
        <div className={clsx("card-content", !showHeader && "pt-2", !isDragMode && "nodrag")}>
          {isEditing ? (
            <textarea
              ref={textareaRef}
              className="card-editor"
              value={localContent}
              onChange={(e) => updateContent(e.target.value)}
              placeholder="Write markdown here..."
            />
          ) : (
            <div onDoubleClick={() => {
              setNodes((nodes) =>
                nodes.map((n) => {
                  if (n.id === id) {
                    return { ...n, data: { ...n.data, viewMode: 'markdown' } };
                  }
                  return n;
                })
              );
            }}>
              <ReactMarkdown 
                components={{
                  a: ({node, ...props}) => <a {...props} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} />
                }}
              >
                {localContent || '*Double click to edit*'}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>

      {/* Handles - all work as both source and target */}
      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-blue-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-blue-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-blue-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-blue-500" />
    </>
  );
}
