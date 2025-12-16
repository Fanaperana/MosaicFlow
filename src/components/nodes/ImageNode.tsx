import { useState, useEffect, useCallback } from 'react';
import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { convertFileSrc } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';
import { listen } from '@tauri-apps/api/event';
import { Image as ImageIcon } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface ImageNodeData {
  nodeType?: 'image';
  title?: string;
  imagePath?: string;
  altText?: string;
  caption?: string;
  objectFit?: 'contain' | 'cover' | 'fill';
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: string;
  borderRadius?: number;
  showHeader?: boolean;
}

type ImageNodeProps = NodeProps & {
  data: ImageNodeData;
  selected?: boolean;
};

export function ImageNode({ data, selected, id }: ImageNodeProps) {
  const { setNodes } = useReactFlow();
  const [imageSrc, setImageSrc] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState(false);
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;
  const objectFit = data.objectFit ?? 'contain';
  const hasImage = !!data.imagePath;

  // Convert local file path to asset URL
  useEffect(() => {
    if (data.imagePath) {
      // Check if it's already an asset URL or web URL
      if (data.imagePath.startsWith('http') || data.imagePath.startsWith('data:') || data.imagePath.startsWith('asset://')) {
        setImageSrc(data.imagePath);
      } else {
        // Convert local path to asset URL
        setImageSrc(convertFileSrc(data.imagePath));
      }
    } else {
      setImageSrc('');
    }
  }, [data.imagePath]);

  // Update image path in node data
  const updateImagePath = useCallback((path: string) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, imagePath: path } };
        }
        return n;
      })
    );
  }, [id, setNodes]);

  // Handle file picker
  const handlePickImage = async () => {
    try {
      const file = await open({
        multiple: false,
        filters: [{
          name: 'Images',
          extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg']
        }]
      });
      if (file) {
        updateImagePath(file);
      }
    } catch (err) {
      console.error('Failed to pick image:', err);
    }
  };

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      // Check if it's an image
      if (file.type.startsWith('image/')) {
        // For files dropped from outside, we need to use the path
        // In Tauri, dropped files have a path property
        const filePath = (file as any).path;
        if (filePath) {
          updateImagePath(filePath);
        } else {
          // Fallback: read as data URL for browser-based drops
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              updateImagePath(event.target.result as string);
            }
          };
          reader.readAsDataURL(file);
        }
      }
    }
  };

  // Listen for Tauri file drop events when this node is selected
  useEffect(() => {
    if (!selected) return;

    const unlisten = listen<{ paths: string[] }>('tauri://drag-drop', (event) => {
      const paths = event.payload.paths;
      if (paths && paths.length > 0) {
        const path = paths[0];
        // Check if it's an image file
        const ext = path.toLowerCase().split('.').pop();
        if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'].includes(ext || '')) {
          updateImagePath(path);
        }
      }
    });

    return () => {
      unlisten.then(fn => fn());
    };
  }, [selected, updateImagePath]);

  const bgColor = data.backgroundColor || '#1e1e1e';
  
  const nodeStyle: React.CSSProperties = {
    borderColor: isDragOver ? '#22c55e' : (data.borderColor || '#333'),
    borderWidth: isDragOver ? 2 : (data.borderWidth ?? 1),
    borderStyle: (data.borderStyle as React.CSSProperties['borderStyle']) || 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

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

  const handleImageClick = () => {
    // Open full-size preview in new window
    if (imageSrc) {
      window.open(imageSrc, '_blank');
    }
  };

  const headerBg = data.headerColor || '#252525';

  return (
    <>
      <NodeResizer 
        minWidth={150} 
        minHeight={150} 
        isVisible={selected} 
        lineClassName="border-green-500" 
        handleClassName="h-3 w-3 bg-green-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("image-node", selected && "selected", isDragOver && "ring-2 ring-green-500")} 
        style={nodeStyle}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <ImageIcon size={12} className="text-green-400 mr-1 flex-shrink-0" />
            <input
              type="text"
              className="flex-1 text-xs font-medium text-zinc-300 bg-transparent outline-none truncate nodrag"
              value={data.title || ''}
              onChange={(e) => updateTitle(e.target.value)}
              placeholder="Image title..."
            />
          </div>
        )}
        
        <div className={clsx("node-content p-1 flex-1 flex items-center justify-center min-h-[100px]", !isDragMode && "nodrag")}>
          {hasImage && imageSrc ? (
            <img 
              src={imageSrc}
              alt={data.altText || data.title || 'Image'}
              className="max-w-full max-h-full cursor-pointer"
              style={{ objectFit }}
              onClick={handleImageClick}
              draggable={false}
              onError={(e) => {
                console.error('Image failed to load:', data.imagePath);
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div 
              className={clsx(
                "flex flex-col items-center justify-center p-4 rounded-lg border-2 border-dashed cursor-pointer transition-colors",
                isDragOver ? "border-green-500 bg-green-500/10" : "border-zinc-600 hover:border-zinc-500"
              )}
              onClick={handlePickImage}
            >
              <ImageIcon size={32} className="text-zinc-400 mb-2" />
              <span className="text-xs text-center text-zinc-400">
                Drop image here<br/>
                or click to browse
              </span>
            </div>
          )}
        </div>

        {data.caption && (
          <div className="px-2 py-1 text-xs text-zinc-400 text-center border-t border-zinc-700">
            {data.caption}
          </div>
        )}
      </div>

      {/* Handles */}
      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-green-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-green-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-green-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-green-500" />
    </>
  );
}
