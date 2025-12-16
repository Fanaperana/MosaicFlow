import { useState, useEffect } from 'react';
import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { convertFileSrc } from '@tauri-apps/api/core';
import clsx from 'clsx';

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

  const bgColor = data.backgroundColor || '#1e1e1e';
  
  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#333',
    borderWidth: data.borderWidth ?? 1,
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
        className={clsx("image-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <span className="text-xs text-green-400 mr-1">🖼</span>
            <input
              type="text"
              className="flex-1 text-xs font-medium text-zinc-300 bg-transparent outline-none truncate nodrag"
              value={data.title || ''}
              onChange={(e) => updateTitle(e.target.value)}
              placeholder="Image title..."
            />
          </div>
        )}
        
        <div className="node-content nodrag p-1 flex-1 flex items-center justify-center min-h-[100px]">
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
            <div className="flex flex-col items-center justify-center text-zinc-500 p-4">
              <span className="text-3xl mb-2">🖼</span>
              <span className="text-xs text-center">No image set.<br/>Use properties panel to add image.</span>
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
