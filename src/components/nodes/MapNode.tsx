import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { MapPin, ExternalLink, Map } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface MapNodeData {
  nodeType?: 'map';
  title?: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  zoomLevel?: number;
  mapProvider?: 'osm' | 'google' | 'bing';
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
}

type MapNodeProps = NodeProps & {
  data: MapNodeData;
  selected?: boolean;
};

export function MapNode({ data, selected, id }: MapNodeProps) {
  const { setNodes } = useReactFlow();
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;
  const lat = data.latitude ?? 0;
  const lng = data.longitude ?? 0;
  const zoom = data.zoomLevel ?? 15;
  const provider = data.mapProvider ?? 'osm';

  const bgColor = data.backgroundColor || '#1e1e1e';

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#333',
    borderWidth: data.borderWidth ?? 1,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<MapNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const getMapUrl = () => {
    if (!lat && !lng) return null;
    
    switch (provider) {
      case 'google':
        return `https://www.google.com/maps?q=${lat},${lng}&z=${zoom}&output=embed`;
      case 'bing':
        return `https://www.bing.com/maps/embed?h=300&w=400&cp=${lat}~${lng}&lvl=${zoom}`;
      default: // OSM
        return `https://www.openstreetmap.org/export/embed.html?bbox=${lng-0.01},${lat-0.01},${lng+0.01},${lat+0.01}&layer=mapnik&marker=${lat},${lng}`;
    }
  };

  const openInMaps = () => {
    if (lat && lng) {
      window.open(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`, '_blank');
    }
  };

  const headerBg = data.headerColor || '#252525';
  const mapUrl = getMapUrl();

  return (
    <>
      <NodeResizer 
        minWidth={250} 
        minHeight={200} 
        isVisible={selected} 
        lineClassName="border-teal-500" 
        handleClassName="h-3 w-3 bg-teal-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("map-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center justify-between px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <div className="flex items-center gap-1">
              <MapPin size={12} className="text-teal-400 flex-shrink-0" />
              <input
                type="text"
                className="flex-1 text-xs font-medium text-zinc-300 bg-transparent outline-none truncate nodrag"
                value={data.title || ''}
                onChange={(e) => updateData({ title: e.target.value })}
                placeholder="Location name..."
              />
            </div>
            {lat && lng && (
              <button 
                className="text-xs text-teal-400 hover:text-teal-300 px-1"
                onClick={openInMaps}
                title="Open in maps"
              >
                <ExternalLink size={12} />
              </button>
            )}
          </div>
        )}
        
        <div className={clsx("node-content p-1 flex-1 min-h-[150px]", !isDragMode && "nodrag")}>
          {mapUrl ? (
            <iframe
              src={mapUrl}
              className="w-full h-full rounded border-0"
              style={{ minHeight: '140px' }}
              title="Map"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-zinc-500 p-4 h-full">
              <Map size={32} className="text-zinc-400 mb-2" />
              <span className="text-xs text-center">No location set.<br/>Set coordinates in properties.</span>
            </div>
          )}
        </div>

        {data.address && (
          <div className="px-2 py-1 text-xs text-zinc-400 border-t border-zinc-700 truncate">
            {data.address}
          </div>
        )}

        {lat && lng && (
          <div className="px-2 py-1 text-[10px] text-zinc-500 border-t border-zinc-700">
            {lat.toFixed(6)}, {lng.toFixed(6)}
          </div>
        )}
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-teal-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-teal-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-teal-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-teal-500" />
    </>
  );
}
