import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { Clock } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface TimestampNodeData {
  nodeType?: 'timestamp';
  title?: string;
  datetime?: string; // ISO string
  timezone?: string;
  format?: 'relative' | 'absolute' | 'both';
  displayMode?: 'single' | 'multi'; // single line or multi-line display
  fontSize?: number; // font size in pixels
  backgroundColor?: string;
  backgroundOpacity?: number;
  headerColor?: string;
  foregroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
  showRelativeTime?: boolean; // show relative time (e.g., "2 days ago")
  // Text styling
  fontFamily?: string;
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  // Lock settings
  positionLocked?: boolean;
  sizeLocked?: boolean;
  // Configurable display options
  showYear?: boolean;
  showMonth?: boolean;
  showDay?: boolean;
  showDayOfWeek?: boolean;
  showHour?: boolean;
  showMinute?: boolean;
  showSecond?: boolean;
  showMillisecond?: boolean;
}

type TimestampNodeProps = NodeProps & {
  data: TimestampNodeData;
  selected?: boolean;
};

export function TimestampNode({ data, selected, id }: TimestampNodeProps) {
  const { setNodes } = useReactFlow();
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? false;
  const format = data.format ?? 'absolute';
  const displayMode = data.displayMode ?? 'multi';
  const fontSize = data.fontSize ?? 14;
  const foregroundColor = data.foregroundColor || '#f59e0b';
  const showRelativeTime = data.showRelativeTime ?? false;
  const fontFamily = data.fontFamily || 'inherit';
  const fontWeight = data.fontWeight || 'normal';
  const fontStyle = data.fontStyle || 'normal';

  // Parse background color with opacity
  const bgColor = data.backgroundColor || '#1e1e1e';
  const bgOpacity = (data.backgroundOpacity ?? 100) / 100;
  
  // Convert hex to rgba
  const hexToRgba = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#f59e0b',
    borderWidth: data.borderWidth ?? 1,
    borderStyle: 'solid',
    backgroundColor: bgColor.startsWith('#') ? hexToRgba(bgColor, bgOpacity) : bgColor,
    borderRadius: data.borderRadius ?? 8,
    fontFamily,
    fontWeight,
    fontStyle,
  };

  const updateData = (updates: Partial<TimestampNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const parts: string[] = [];
      
      // Build date string based on configurable options
      const showYear = data.showYear !== false;
      const showMonth = data.showMonth !== false;
      const showDay = data.showDay !== false;
      const showDayOfWeek = data.showDayOfWeek !== false;
      
      if (showDayOfWeek) {
        parts.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
      }
      if (showMonth) {
        parts.push(date.toLocaleDateString('en-US', { month: 'short' }));
      }
      if (showDay) {
        parts.push(date.getDate().toString());
      }
      if (showYear) {
        parts.push(date.getFullYear().toString());
      }
      
      return parts.join(' ') || 'Date hidden';
    } catch {
      return 'Invalid date';
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      
      const showHour = data.showHour !== false;
      const showMinute = data.showMinute !== false;
      const showSecond = data.showSecond !== false;
      const showMillisecond = data.showMillisecond || false;
      
      if (showHour || showMinute || showSecond) {
        const timeOptions: Intl.DateTimeFormatOptions = {
          hour12: true,
        };
        if (showHour) timeOptions.hour = '2-digit';
        if (showMinute) timeOptions.minute = '2-digit';
        if (showSecond) timeOptions.second = '2-digit';
        
        let timeStr = date.toLocaleTimeString('en-US', timeOptions);
        
        if (showMillisecond) {
          timeStr += `.${date.getMilliseconds().toString().padStart(3, '0')}`;
        }
        
        return timeStr;
      }
      
      return '';
    } catch {
      return '';
    }
  };

  const getRelativeTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffMinutes = Math.floor(diffMs / (1000 * 60));

      if (diffDays > 365) return `${Math.floor(diffDays / 365)} year(s) ago`;
      if (diffDays > 30) return `${Math.floor(diffDays / 30)} month(s) ago`;
      if (diffDays > 0) return `${diffDays} day(s) ago`;
      if (diffHours > 0) return `${diffHours} hour(s) ago`;
      if (diffMinutes > 0) return `${diffMinutes} minute(s) ago`;
      return 'Just now';
    } catch {
      return '';
    }
  };

  const headerBg = data.headerColor || '#252525';
  const sizeLocked = data.sizeLocked ?? false;

  return (
    <>
      <NodeResizer 
        minWidth={120} 
        minHeight={40} 
        isVisible={selected && !sizeLocked} 
        lineClassName="border-amber-500" 
        handleClassName="h-3 w-3 bg-amber-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("timestamp-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <Clock size={12} className="text-amber-400 mr-1 flex-shrink-0" />
            <input
              type="text"
              className="flex-1 text-xs font-medium text-zinc-300 bg-transparent outline-none truncate nodrag"
              value={data.title || ''}
              onChange={(e) => updateData({ title: e.target.value })}
              placeholder="Event name..."
            />
          </div>
        )}
        
        <div className={clsx(
          "node-content p-1.5 flex items-center justify-center gap-1.5",
          displayMode === 'single' ? "flex-row" : "flex-col",
          !isDragMode && "nodrag"
        )}>
          {!showHeader && <Clock size={Math.max(12, fontSize - 2)} className="flex-shrink-0" style={{ color: foregroundColor }} />}
          {data.datetime ? (
            displayMode === 'single' ? (
              // Single line mode - compact inline display
              <div className="flex items-center gap-1.5 flex-wrap justify-center" style={{ fontSize: `${fontSize}px`, color: foregroundColor }}>
                {format !== 'relative' && (
                  <>
                    <span className="font-medium whitespace-nowrap">{formatDate(data.datetime)}</span>
                    {formatTime(data.datetime) && (
                      <span className="text-zinc-400 whitespace-nowrap" style={{ fontSize: `${Math.max(10, fontSize - 2)}px` }}>
                        {formatTime(data.datetime)}
                      </span>
                    )}
                  </>
                )}
                {showRelativeTime && (
                  <span className="text-zinc-500 italic whitespace-nowrap" style={{ fontSize: `${Math.max(9, fontSize - 4)}px` }}>
                    ({getRelativeTime(data.datetime)})
                  </span>
                )}
                {format === 'relative' && (
                  <span className="whitespace-nowrap">{getRelativeTime(data.datetime)}</span>
                )}
              </div>
            ) : (
              // Multi-line mode - stacked display
              <div className="space-y-0.5 text-center">
                {(format === 'absolute' || format === 'both') && (
                  <>
                    <div className="font-medium" style={{ color: foregroundColor, fontSize: `${fontSize}px` }}>
                      {formatDate(data.datetime)}
                    </div>
                    <div className="text-zinc-400" style={{ fontSize: `${Math.max(10, fontSize - 2)}px` }}>
                      {formatTime(data.datetime)}
                    </div>
                  </>
                )}
                {format === 'relative' && (
                  <div style={{ color: foregroundColor, fontSize: `${fontSize}px` }}>
                    {getRelativeTime(data.datetime)}
                  </div>
                )}
                {showRelativeTime && format !== 'relative' && (
                  <div className="text-zinc-500 italic" style={{ fontSize: `${Math.max(9, fontSize - 4)}px` }}>
                    {getRelativeTime(data.datetime)}
                  </div>
                )}
                {data.timezone && data.timezone !== 'local' && (
                  <div className="text-zinc-600" style={{ fontSize: `${Math.max(9, fontSize - 4)}px` }}>
                    {data.timezone}
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="text-xs text-zinc-500">
              Set time in properties
            </div>
          )}
        </div>
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-amber-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-amber-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-amber-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-amber-500" />
    </>
  );
}
