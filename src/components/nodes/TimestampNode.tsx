import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import clsx from 'clsx';

interface TimestampNodeData {
  nodeType?: 'timestamp';
  title?: string;
  datetime?: string; // ISO string
  timezone?: string;
  format?: 'relative' | 'absolute' | 'both';
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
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

  const showHeader = data.showHeader ?? true;
  const format = data.format ?? 'both';

  const bgColor = data.backgroundColor || '#1e1e1e';

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#f59e0b',
    borderWidth: data.borderWidth ?? 1,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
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
      const parts: string[] = [];
      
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

  return (
    <>
      <NodeResizer 
        minWidth={150} 
        minHeight={60} 
        isVisible={selected} 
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
            <span className="text-xs mr-1">🕐</span>
            <input
              type="text"
              className="flex-1 text-xs font-medium text-zinc-300 bg-transparent outline-none truncate nodrag"
              value={data.title || ''}
              onChange={(e) => updateData({ title: e.target.value })}
              placeholder="Event name..."
            />
          </div>
        )}
        
        <div className="node-content nodrag p-2 text-center">
          {data.datetime ? (
            <div className="space-y-1">
              {(format === 'absolute' || format === 'both') && (
                <>
                  <div className="text-sm font-medium text-amber-400">
                    {formatDate(data.datetime)}
                  </div>
                  <div className="text-xs text-zinc-400">
                    {formatTime(data.datetime)}
                  </div>
                </>
              )}
              {(format === 'relative' || format === 'both') && (
                <div className="text-xs text-zinc-500 italic">
                  {getRelativeTime(data.datetime)}
                </div>
              )}
              {data.timezone && (
                <div className="text-[10px] text-zinc-600">
                  {data.timezone}
                </div>
              )}
            </div>
          ) : (
            <div className="text-xs text-zinc-500">
              No datetime set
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
