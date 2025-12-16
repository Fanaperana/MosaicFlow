import { useState, useEffect, useRef } from 'react';
import { useReactFlow, Edge, Node } from '@xyflow/react';
import { HexColorPicker } from 'react-colorful';
import { 
  ChevronLeft, 
  ChevronRight, 
  Image as ImageIcon, 
  Link, 
  Trash2,
  ArrowRight, 
  Minus, 
  Activity,
  Eye,
  Edit3,
  Square,
  Type,
  Palette,
  Settings,
  Layers,
  MoreHorizontal
} from 'lucide-react';
import { open } from '@tauri-apps/plugin-dialog';
import { convertFileSrc } from '@tauri-apps/api/core';
import clsx from 'clsx';

// Generic node data type
interface AnyNodeData {
  nodeType?: string;
  title?: string;
  content?: string;
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  showHeader?: boolean;
  viewMode?: 'edit' | 'preview' | 'markdown';
  imagePath?: string;
  [key: string]: unknown;
}

type PropertiesDrawerProps = {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  isOpen: boolean;
  onToggle: () => void;
};

export function PropertiesDrawer({ selectedNode, selectedEdge, isOpen, onToggle }: PropertiesDrawerProps) {
  const { setNodes, setEdges, deleteElements } = useReactFlow();
  
  // Node state
  const [color, setColor] = useState('#1e1e1e');
  const [borderColor, setBorderColor] = useState('#333333');
  const [borderWidth, setBorderWidth] = useState(1);
  const [showHeader, setShowHeader] = useState(true);
  const [title, setTitle] = useState('');
  const [viewMode, setViewMode] = useState<'edit' | 'preview' | 'markdown'>('preview');
  const [activeColorPicker, setActiveColorPicker] = useState<'fill' | 'border' | 'stroke' | null>(null);
  
  // Edge state
  const [strokeColor, setStrokeColor] = useState('#555555');
  const [strokeWidth, setStrokeWidth] = useState(1);
  const [edgeLabel, setEdgeLabel] = useState('');

  // Track the last synced node/edge ID to prevent unnecessary state updates
  const lastNodeIdRef = useRef<string | null>(null);
  const lastEdgeIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (selectedNode && selectedNode.id !== lastNodeIdRef.current) {
      lastNodeIdRef.current = selectedNode.id;
      const data = selectedNode.data as AnyNodeData;
      setColor(data.color || data.backgroundColor || '#1e1e1e');
      setBorderColor(data.borderColor || '#333333');
      setBorderWidth(data.borderWidth ?? 1);
      setShowHeader(data.showHeader ?? true);
      setTitle(data.title || '');
      setViewMode(data.viewMode || 'preview');
    } else if (!selectedNode) {
      lastNodeIdRef.current = null;
    }
  }, [selectedNode?.id]);

  useEffect(() => {
    if (selectedEdge && selectedEdge.id !== lastEdgeIdRef.current) {
      lastEdgeIdRef.current = selectedEdge.id;
      setStrokeColor((selectedEdge.style?.stroke as string) || '#555555');
      setStrokeWidth((selectedEdge.style?.strokeWidth as number) || 1);
      setEdgeLabel((selectedEdge.label as string) || '');
    } else if (!selectedEdge) {
      lastEdgeIdRef.current = null;
    }
  }, [selectedEdge?.id]);

  const updateNode = (updates: Partial<AnyNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === selectedNode?.id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const handleColorChange = (newColor: string) => {
    setColor(newColor);
    updateNode({ color: newColor, backgroundColor: newColor });
  };

  const handleBorderColorChange = (newColor: string) => {
    setBorderColor(newColor);
    updateNode({ borderColor: newColor });
  };

  const handleBorderWidthChange = (width: number) => {
    setBorderWidth(width);
    updateNode({ borderWidth: width });
  };

  const handleShowHeaderChange = (show: boolean) => {
    setShowHeader(show);
    updateNode({ showHeader: show });
  };

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    updateNode({ title: newTitle });
  };

  const handleViewModeChange = (mode: 'markdown' | 'preview') => {
    setViewMode(mode);
    updateNode({ viewMode: mode });
  };

  const addImageToNode = async () => {
    try {
      const file = await open({
        multiple: false,
        filters: [{
          name: 'Images',
          extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp']
        }]
      });

      if (file) {
        const assetUrl = convertFileSrc(file);
        const markdownImage = `\n![Image](${assetUrl})\n`;
        
        setNodes((nodes) =>
          nodes.map((n) => {
            if (n.id === selectedNode?.id) {
              return { 
                ...n, 
                data: { 
                  ...n.data, 
                  content: (n.data.content || '') + markdownImage 
                } 
              };
            }
            return n;
          })
        );
      }
    } catch (err) {
      console.error('Failed to add image:', err);
    }
  };

  const addLinkToNode = () => {
    const url = prompt('Enter URL:');
    if (url) {
      const markdownLink = `\n[Link](${url})\n`;
      setNodes((nodes) =>
        nodes.map((n) => {
          if (n.id === selectedNode?.id) {
            return { 
              ...n, 
              data: { 
                ...n.data, 
                content: (n.data.content || '') + markdownLink 
              } 
            };
          }
          return n;
        })
      );
    }
  };

  // Edge updates
  const updateEdge = (updates: Partial<Edge>) => {
    setEdges((edges) =>
      edges.map((e) => {
        if (e.id === selectedEdge?.id) {
          return { ...e, ...updates };
        }
        return e;
      })
    );
  };

  const updateEdgeStyle = (styleUpdates: Record<string, unknown>) => {
    setEdges((edges) =>
      edges.map((e) => {
        if (e.id === selectedEdge?.id) {
          return { ...e, style: { ...e.style, ...styleUpdates } };
        }
        return e;
      })
    );
  };

  const handleStrokeColorChange = (newColor: string) => {
    setStrokeColor(newColor);
    updateEdgeStyle({ stroke: newColor });
  };

  const handleStrokeWidthChange = (width: number) => {
    setStrokeWidth(width);
    updateEdgeStyle({ strokeWidth: width });
  };

  const handleEdgeLabelChange = (label: string) => {
    setEdgeLabel(label);
    updateEdge({ label });
  };

  const deleteSelected = () => {
    if (selectedNode) {
      deleteElements({ nodes: [{ id: selectedNode.id }] });
    } else if (selectedEdge) {
      deleteElements({ edges: [{ id: selectedEdge.id }] });
    }
  };

  return (
    <div 
      className={clsx(
        "absolute top-0 right-0 h-full bg-zinc-900 border-l border-zinc-800 shadow-2xl z-50 transition-all duration-300 flex",
        isOpen ? "w-72" : "w-10"
      )}
    >
      {/* Toggle Button */}
      <button 
        onClick={onToggle}
        className="absolute -left-3 top-1/2 -translate-y-1/2 bg-zinc-800 border border-zinc-700 rounded-full p-1 hover:bg-zinc-700 z-10"
      >
        {isOpen ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {isOpen && (
        <div className="flex-1 overflow-y-auto p-4 text-zinc-200">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-800">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-zinc-400">
              {selectedNode ? 'Node' : selectedEdge ? 'Edge' : 'Properties'}
            </h3>
            {(selectedNode || selectedEdge) && (
              <button 
                onClick={deleteSelected}
                className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-zinc-800"
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>

          {!selectedNode && !selectedEdge && (
            <p className="text-zinc-500 text-sm">Select a node or edge to edit its properties.</p>
          )}

          {selectedNode && (
            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="flex items-center gap-2 text-xs font-medium mb-1.5 text-zinc-400 uppercase tracking-wide">
                  <Type size={12} /> Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Node title..."
                  className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Show Header */}
              <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800 -mx-2">
                <input 
                  type="checkbox" 
                  checked={showHeader}
                  onChange={(e) => handleShowHeaderChange(e.target.checked)}
                  className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm">Show Header</span>
              </label>

              {/* View Mode */}
              <div>
                <label className="flex items-center gap-2 text-xs font-medium mb-1.5 text-zinc-400 uppercase tracking-wide">
                  <Eye size={12} /> View Mode
                </label>
                <div className="grid grid-cols-2 gap-1">
                  <button 
                    onClick={() => handleViewModeChange('markdown')}
                    className={clsx(
                      "p-2 rounded text-xs flex items-center justify-center gap-1",
                      viewMode === 'markdown' ? 'bg-blue-600' : 'bg-zinc-800 hover:bg-zinc-700'
                    )}
                  >
                    <Edit3 size={12} /> Markdown
                  </button>
                  <button 
                    onClick={() => handleViewModeChange('preview')}
                    className={clsx(
                      "p-2 rounded text-xs flex items-center justify-center gap-1",
                      viewMode === 'preview' ? 'bg-blue-600' : 'bg-zinc-800 hover:bg-zinc-700'
                    )}
                  >
                    <Eye size={12} /> Preview
                  </button>
                </div>
              </div>

              {/* Fill Color */}
              <div>
                <label className="flex items-center gap-2 text-xs font-medium mb-1.5 text-zinc-400 uppercase tracking-wide">
                  <Palette size={12} /> Fill Color
                </label>
                <div 
                  className="w-full h-8 rounded border border-zinc-700 cursor-pointer flex items-center px-2 gap-2"
                  onClick={() => setActiveColorPicker(activeColorPicker === 'fill' ? null : 'fill')}
                >
                  <div className="w-5 h-5 rounded" style={{ backgroundColor: color }} />
                  <span className="text-xs text-zinc-400">{color}</span>
                </div>
                {activeColorPicker === 'fill' && (
                  <div className="mt-2">
                    <HexColorPicker color={color} onChange={handleColorChange} className="!w-full" />
                  </div>
                )}
              </div>

              {/* Border Color */}
              <div>
                <label className="flex items-center gap-2 text-xs font-medium mb-1.5 text-zinc-400 uppercase tracking-wide">
                  <Square size={12} /> Border Color
                </label>
                <div 
                  className="w-full h-8 rounded border border-zinc-700 cursor-pointer flex items-center px-2 gap-2"
                  onClick={() => setActiveColorPicker(activeColorPicker === 'border' ? null : 'border')}
                >
                  <div className="w-5 h-5 rounded border-2" style={{ borderColor: borderColor, backgroundColor: 'transparent' }} />
                  <span className="text-xs text-zinc-400">{borderColor}</span>
                </div>
                {activeColorPicker === 'border' && (
                  <div className="mt-2">
                    <HexColorPicker color={borderColor} onChange={handleBorderColorChange} className="!w-full" />
                  </div>
                )}
              </div>

              {/* Border Width */}
              <div>
                <label className="flex items-center gap-2 text-xs font-medium mb-1.5 text-zinc-400 uppercase tracking-wide">
                  <Layers size={12} /> Border Width
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.5"
                    value={borderWidth}
                    onChange={(e) => handleBorderWidthChange(parseFloat(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-xs text-zinc-400 w-8">{borderWidth}px</span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 border-t border-zinc-800">
                <label className="flex items-center gap-2 text-xs font-medium mb-1.5 text-zinc-400 uppercase tracking-wide">
                  <MoreHorizontal size={12} /> Actions
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={addImageToNode}
                    className="flex items-center justify-center gap-1 bg-zinc-800 hover:bg-zinc-700 p-2 rounded text-xs"
                  >
                    <ImageIcon size={12} /> Image
                  </button>
                  <button 
                    onClick={addLinkToNode}
                    className="flex items-center justify-center gap-1 bg-zinc-800 hover:bg-zinc-700 p-2 rounded text-xs"
                  >
                    <Link size={12} /> Link
                  </button>
                </div>
              </div>

              {/* Image Node Specific Properties */}
              {(selectedNode.data as AnyNodeData).nodeType === 'image' && (
                <div className="pt-2 border-t border-zinc-800">
                  <label className="flex items-center gap-2 text-xs font-medium mb-1.5 text-zinc-400 uppercase tracking-wide">
                    <ImageIcon size={12} /> Image Source
                  </label>
                  <div className="space-y-2">
                    <button 
                      onClick={async () => {
                        try {
                          const file = await open({
                            multiple: false,
                            filters: [{
                              name: 'Images',
                              extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg']
                            }]
                          });
                          if (file) {
                            updateNode({ imagePath: file });
                          }
                        } catch (err) {
                          console.error('Failed to pick image:', err);
                        }
                      }}
                      className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 p-2 rounded text-xs font-medium"
                    >
                      <ImageIcon size={14} /> Choose Image File
                    </button>
                    {(selectedNode.data as AnyNodeData).imagePath && (
                      <div className="text-xs text-zinc-500 truncate p-2 bg-zinc-800 rounded">
                        {String((selectedNode.data as AnyNodeData).imagePath).split(/[/\\]/).pop() || 'Unknown file'}
                      </div>
                    )}
                    <p className="text-[10px] text-zinc-600">
                      Tip: You can also drag & drop an image directly onto the node
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {selectedEdge && (
            <div className="space-y-4">
              {/* Edge Label */}
              <div>
                <label className="flex items-center gap-2 text-xs font-medium mb-1.5 text-zinc-400 uppercase tracking-wide">
                  <Type size={12} /> Label
                </label>
                <input
                  type="text"
                  value={edgeLabel}
                  onChange={(e) => handleEdgeLabelChange(e.target.value)}
                  placeholder="Edge label..."
                  className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Line Type */}
              <div>
                <label className="flex items-center gap-2 text-xs font-medium mb-1.5 text-zinc-400 uppercase tracking-wide">
                  <Settings size={12} /> Line Type
                </label>
                <div className="grid grid-cols-2 gap-1">
                  {['default', 'straight', 'step', 'smoothstep'].map((type) => (
                    <button 
                      key={type}
                      onClick={() => updateEdge({ type })}
                      className={clsx(
                        "p-2 rounded text-xs capitalize",
                        selectedEdge.type === type ? 'bg-blue-600' : 'bg-zinc-800 hover:bg-zinc-700'
                      )}
                    >
                      {type === 'default' ? 'Bezier' : type === 'smoothstep' ? 'Smooth' : type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stroke Color */}
              <div>
                <label className="flex items-center gap-2 text-xs font-medium mb-1.5 text-zinc-400 uppercase tracking-wide">
                  <Palette size={12} /> Stroke Color
                </label>
                <div 
                  className="w-full h-8 rounded border border-zinc-700 cursor-pointer flex items-center px-2 gap-2"
                  onClick={() => setActiveColorPicker(activeColorPicker === 'stroke' ? null : 'stroke')}
                >
                  <div className="w-5 h-5 rounded" style={{ backgroundColor: strokeColor }} />
                  <span className="text-xs text-zinc-400">{strokeColor}</span>
                </div>
                {activeColorPicker === 'stroke' && (
                  <div className="mt-2">
                    <HexColorPicker color={strokeColor} onChange={handleStrokeColorChange} className="!w-full" />
                  </div>
                )}
              </div>

              {/* Stroke Width */}
              <div>
                <label className="flex items-center gap-2 text-xs font-medium mb-1.5 text-zinc-400 uppercase tracking-wide">
                  <Layers size={12} /> Stroke Width
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="1"
                    max="8"
                    step="0.5"
                    value={strokeWidth}
                    onChange={(e) => handleStrokeWidthChange(parseFloat(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-xs text-zinc-400 w-8">{strokeWidth}px</span>
                </div>
              </div>

              {/* Style Options */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800 -mx-2">
                  <input 
                    type="checkbox" 
                    checked={selectedEdge.animated || false}
                    onChange={(e) => updateEdge({ animated: e.target.checked })}
                    className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500"
                  />
                  <Activity size={14} />
                  <span className="text-sm">Animated</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800 -mx-2">
                  <input 
                    type="checkbox" 
                    checked={!!selectedEdge.style?.strokeDasharray}
                    onChange={(e) => updateEdgeStyle({ strokeDasharray: e.target.checked ? '5,5' : undefined })}
                    className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500"
                  />
                  <Minus size={14} />
                  <span className="text-sm">Dashed</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800 -mx-2">
                  <input 
                    type="checkbox" 
                    checked={!!selectedEdge.markerEnd}
                    onChange={(e) => updateEdge({ markerEnd: e.target.checked ? { type: 'arrowclosed' } : undefined })}
                    className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500"
                  />
                  <ArrowRight size={14} />
                  <span className="text-sm">Arrow End</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800 -mx-2">
                  <input 
                    type="checkbox" 
                    checked={!!selectedEdge.markerStart}
                    onChange={(e) => updateEdge({ markerStart: e.target.checked ? { type: 'arrowclosed' } : undefined })}
                    className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500"
                  />
                  <ArrowRight size={14} className="rotate-180" />
                  <span className="text-sm">Arrow Start</span>
                </label>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
