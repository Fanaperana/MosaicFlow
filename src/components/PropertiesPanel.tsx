import { useState, useEffect } from 'react';
import { useReactFlow, Edge, Node } from '@xyflow/react';
import { HexColorPicker } from 'react-colorful';
import { X, Image as ImageIcon, ArrowRight, Minus, Activity } from 'lucide-react';
import { open } from '@tauri-apps/plugin-dialog';
import { convertFileSrc } from '@tauri-apps/api/core';
import { NodeData } from '../types';

type PropertiesPanelProps = {
  selectedNode: Node<NodeData> | null;
  selectedEdge: Edge | null;
  onClose: () => void;
};

export function PropertiesPanel({ selectedNode, selectedEdge, onClose }: PropertiesPanelProps) {
  const { setNodes, setEdges } = useReactFlow();
  const [color, setColor] = useState('#1e1e1e');

  useEffect(() => {
    if (selectedNode) {
      setColor(selectedNode.data.color || '#1e1e1e');
    }
  }, [selectedNode]);

  const updateNodeColor = (newColor: string) => {
    setColor(newColor);
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === selectedNode?.id) {
          return { ...n, data: { ...n.data, color: newColor } };
        }
        return n;
      })
    );
  };

  const addImage = async () => {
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

  const updateEdgeType = (type: string) => {
    setEdges((edges) =>
      edges.map((e) => {
        if (e.id === selectedEdge?.id) {
          return { ...e, type };
        }
        return e;
      })
    );
  };

  const updateEdgeAnimated = (animated: boolean) => {
    setEdges((edges) =>
      edges.map((e) => {
        if (e.id === selectedEdge?.id) {
          return { ...e, animated };
        }
        return e;
      })
    );
  };

  const updateEdgeStyle = (dashed: boolean) => {
    setEdges((edges) =>
      edges.map((e) => {
        if (e.id === selectedEdge?.id) {
          return { 
            ...e, 
            style: { ...e.style, strokeDasharray: dashed ? '5,5' : undefined } 
          };
        }
        return e;
      })
    );
  };

  const updateEdgeMarker = (hasArrow: boolean) => {
    setEdges((edges) =>
      edges.map((e) => {
        if (e.id === selectedEdge?.id) {
          return { 
            ...e, 
            markerEnd: hasArrow ? { type: 'arrowclosed' } : undefined 
          };
        }
        return e;
      })
    );
  };

  if (!selectedNode && !selectedEdge) return null;

  return (
    <div className="absolute top-4 right-4 w-80 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl p-4 text-zinc-200 z-50 max-h-[90vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-lg">
          {selectedNode ? 'Node Properties' : 'Edge Properties'}
        </h3>
        <button onClick={onClose} className="text-zinc-500 hover:text-white">
          <X size={20} />
        </button>
      </div>

      {selectedNode && (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-zinc-400">Color</label>
            <HexColorPicker color={color} onChange={updateNodeColor} className="w-full !w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-zinc-400">Actions</label>
            <button 
              onClick={addImage}
              className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 p-2 rounded border border-zinc-700 transition-colors"
            >
              <ImageIcon size={16} />
              Add Image
            </button>
          </div>
        </div>
      )}

      {selectedEdge && (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-zinc-400">Line Type</label>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => updateEdgeType('default')}
                className={`p-2 rounded border text-sm ${selectedEdge.type === 'default' ? 'bg-blue-600 border-blue-500' : 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700'}`}
              >
                Bezier
              </button>
              <button 
                onClick={() => updateEdgeType('straight')}
                className={`p-2 rounded border text-sm ${selectedEdge.type === 'straight' ? 'bg-blue-600 border-blue-500' : 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700'}`}
              >
                Straight
              </button>
              <button 
                onClick={() => updateEdgeType('step')}
                className={`p-2 rounded border text-sm ${selectedEdge.type === 'step' ? 'bg-blue-600 border-blue-500' : 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700'}`}
              >
                Step
              </button>
              <button 
                onClick={() => updateEdgeType('smoothstep')}
                className={`p-2 rounded border text-sm ${selectedEdge.type === 'smoothstep' ? 'bg-blue-600 border-blue-500' : 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700'}`}
              >
                Smooth Step
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-zinc-400">Style</label>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800">
                <input 
                  type="checkbox" 
                  checked={selectedEdge.animated || false}
                  onChange={(e) => updateEdgeAnimated(e.target.checked)}
                  className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500"
                />
                <Activity size={16} />
                <span>Animated</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800">
                <input 
                  type="checkbox" 
                  checked={!!selectedEdge.style?.strokeDasharray}
                  onChange={(e) => updateEdgeStyle(e.target.checked)}
                  className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500"
                />
                <Minus size={16} />
                <span>Dashed</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800">
                <input 
                  type="checkbox" 
                  checked={!!selectedEdge.markerEnd}
                  onChange={(e) => updateEdgeMarker(e.target.checked)}
                  className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500"
                />
                <ArrowRight size={16} />
                <span>Arrow Head</span>
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
