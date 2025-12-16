import { useState, useRef, useEffect } from 'react';
import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import ReactMarkdown from 'react-markdown';
import { convertFileSrc } from '@tauri-apps/api/core';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

// Markdown styling options
export interface MarkdownStyles {
  fontFamily?: string;
  fontSize?: number;
  headingColor?: string;
  textColor?: string;
  linkColor?: string;
  codeBackground?: string;
  lineHeight?: number;
}

// Node data type used by React Flow
interface NoteNodeData {
  nodeType?: 'note';
  title?: string;
  content?: string;
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: string;
  borderRadius?: number;
  showHeader?: boolean;
  viewMode?: 'edit' | 'preview';
  markdownStyles?: MarkdownStyles;
}

type NoteNodeProps = NodeProps & {
  data: NoteNodeData;
  selected?: boolean;
};

export function NoteNode({ data, selected, id }: NoteNodeProps) {
  const [localContent, setLocalContent] = useState(data.content || '');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { setNodes } = useReactFlow();
  const { interactionMode } = useInteractionMode();

  const showHeader = data.showHeader ?? true;
  const viewMode = data.viewMode ?? 'preview';
  const isEditing = viewMode === 'edit';
  
  // In drag mode, allow dragging from anywhere; otherwise use nodrag on content
  const isDragMode = interactionMode === 'drag';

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

  const toggleEditMode = () => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { 
            ...n, 
            data: { 
              ...n.data, 
              viewMode: isEditing ? 'preview' : 'edit' 
            } 
          };
        }
        return n;
      })
    );
  };

  const bgColor = data.backgroundColor || '#1e1e1e';
  const bdrColor = data.borderColor || bgColor || '#333';

  const nodeStyle: React.CSSProperties = {
    borderColor: bdrColor,
    borderWidth: data.borderWidth ?? 1,
    borderStyle: (data.borderStyle as React.CSSProperties['borderStyle']) || 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const headerBg = data.headerColor || bgColor || '#252525';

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
        className={clsx("note-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center justify-between px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <span className="text-xs font-medium text-zinc-300 truncate flex-1">
              {data.title || 'Note'}
            </span>
            <button 
              className="text-xs text-zinc-400 hover:text-white px-1 nodrag"
              onClick={toggleEditMode}
            >
              {isEditing ? '✓' : '✎'}
            </button>
          </div>
        )}
        
        <div className={clsx(
          "node-content p-2 flex-1 min-h-0",
          !showHeader && "pt-2",
          isEditing ? "overflow-hidden" : "overflow-auto scrollbar-thin",
          !isDragMode && "nodrag" // Only apply nodrag when not in drag mode
        )}>
          {isEditing ? (
            <textarea
              ref={textareaRef}
              className="w-full h-full bg-transparent text-zinc-200 text-sm resize-none outline-none font-mono overflow-y-auto overflow-x-hidden scrollbar-thin"
              value={localContent}
              onChange={(e) => updateContent(e.target.value)}
              placeholder="Write markdown here..."
            />
          ) : (
            <div 
              className="prose prose-sm prose-invert max-w-none"
              onDoubleClick={toggleEditMode}
              style={{
                fontFamily: data.markdownStyles?.fontFamily || 'inherit',
                fontSize: data.markdownStyles?.fontSize ? `${data.markdownStyles.fontSize}px` : undefined,
                color: data.markdownStyles?.textColor || undefined,
                lineHeight: data.markdownStyles?.lineHeight || undefined,
              }}
            >
              <ReactMarkdown 
                components={{
                  a: ({ ...props}) => (
                    <a 
                      {...props} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      onClick={(e) => e.stopPropagation()} 
                      style={{ color: data.markdownStyles?.linkColor || undefined }}
                      className={!data.markdownStyles?.linkColor ? "text-blue-400 hover:text-blue-300" : "hover:opacity-80"}
                    />
                  ),
                  h1: ({ ...props }) => (
                    <h1 {...props} style={{ color: data.markdownStyles?.headingColor || undefined }} />
                  ),
                  h2: ({ ...props }) => (
                    <h2 {...props} style={{ color: data.markdownStyles?.headingColor || undefined }} />
                  ),
                  h3: ({ ...props }) => (
                    <h3 {...props} style={{ color: data.markdownStyles?.headingColor || undefined }} />
                  ),
                  h4: ({ ...props }) => (
                    <h4 {...props} style={{ color: data.markdownStyles?.headingColor || undefined }} />
                  ),
                  code: ({ className, children, ...props }) => {
                    const isInline = !className;
                    return isInline ? (
                      <code 
                        {...props} 
                        className={className}
                        style={{ backgroundColor: data.markdownStyles?.codeBackground || undefined }}
                      >
                        {children}
                      </code>
                    ) : (
                      <code 
                        {...props} 
                        className={className}
                        style={{ backgroundColor: data.markdownStyles?.codeBackground || undefined }}
                      >
                        {children}
                      </code>
                    );
                  },
                  pre: ({ ...props }) => (
                    <pre {...props} style={{ backgroundColor: data.markdownStyles?.codeBackground || undefined }} />
                  ),
                  img: ({ src, alt, ...props }) => {
                    // Convert local file paths to asset URLs for Tauri
                    let imageSrc = src || '';
                    if (imageSrc && !imageSrc.startsWith('http') && !imageSrc.startsWith('data:') && !imageSrc.startsWith('asset://')) {
                      // It's a local file path, convert it
                      imageSrc = convertFileSrc(imageSrc);
                    }
                    return (
                      <img 
                        {...props}
                        src={imageSrc}
                        alt={alt || 'Image'}
                        className="max-w-full h-auto rounded"
                        draggable={false}
                        onError={(e) => {
                          // Fallback for broken images
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    );
                  }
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
