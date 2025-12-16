import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { ShieldAlert, FileText, Skull } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface HashNodeData {
  nodeType?: 'hash';
  title?: string;
  hashValue?: string;
  hashType?: 'md5' | 'sha1' | 'sha256' | 'sha512' | 'ssdeep' | 'unknown';
  filename?: string;
  fileSize?: string;
  malwareFamily?: string;
  firstSeen?: string;
  threatLevel?: 'clean' | 'suspicious' | 'malicious' | 'unknown';
  vtDetections?: string;
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
}

type HashNodeProps = NodeProps & {
  data: HashNodeData;
  selected?: boolean;
};

export function HashNode({ data, selected, id }: HashNodeProps) {
  const { setNodes } = useReactFlow();
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;
  const hashType = data.hashType || 'unknown';
  const threatLevel = data.threatLevel || 'unknown';

  const bgColor = data.backgroundColor || '#1e1e1e';

  const getThreatColor = () => {
    switch (threatLevel) {
      case 'clean': return '#22c55e';
      case 'suspicious': return '#f59e0b';
      case 'malicious': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || getThreatColor(),
    borderWidth: data.borderWidth ?? 2,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<HashNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const lookupVT = () => {
    if (data.hashValue) {
      window.open(`https://www.virustotal.com/gui/search/${data.hashValue}`, '_blank');
    }
  };

  const lookupMB = () => {
    if (data.hashValue) {
      window.open(`https://bazaar.abuse.ch/browse.php?search=${data.hashValue}`, '_blank');
    }
  };

  const copyHash = () => {
    if (data.hashValue) {
      navigator.clipboard.writeText(data.hashValue);
    }
  };

  const headerBg = data.headerColor || '#252525';

  return (
    <>
      <NodeResizer 
        minWidth={250} 
        minHeight={80} 
        isVisible={selected} 
        lineClassName="border-orange-500" 
        handleClassName="h-3 w-3 bg-orange-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("hash-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center justify-between px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <div className="flex items-center gap-1">
              <ShieldAlert size={12} className="text-orange-400 flex-shrink-0" />
              <select
                className="text-[10px] bg-zinc-800 text-zinc-300 px-1 rounded border border-zinc-700 outline-none uppercase nodrag"
                value={hashType}
                onChange={(e) => updateData({ hashType: e.target.value as HashNodeData['hashType'] })}
              >
                <option value="md5">MD5</option>
                <option value="sha1">SHA1</option>
                <option value="sha256">SHA256</option>
                <option value="sha512">SHA512</option>
                <option value="ssdeep">SSDEEP</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
            <div className="flex gap-1">
              <button 
                className="text-[10px] text-orange-400 hover:text-orange-300"
                onClick={lookupVT}
                title="VirusTotal"
              >
                VT
              </button>
              <button 
                className="text-[10px] text-orange-400 hover:text-orange-300"
                onClick={lookupMB}
                title="MalwareBazaar"
              >
                MB
              </button>
              <button 
                className="text-[10px] text-zinc-500 hover:text-zinc-300"
                onClick={copyHash}
                title="Copy"
              >
                📋
              </button>
            </div>
          </div>
        )}
        
        <div className={clsx("node-content p-2 space-y-1", !isDragMode && "nodrag")}>
          {/* Hash Value */}
          <input
            type="text"
            className="w-full text-xs font-mono text-orange-400 bg-zinc-800/50 px-2 py-1 rounded outline-none border border-zinc-700 focus:border-orange-500"
            value={data.hashValue || ''}
            onChange={(e) => updateData({ hashValue: e.target.value })}
            placeholder="Enter hash value..."
          />

          {/* Threat indicator */}
          <div className="flex items-center justify-between">
            <select
              className="text-[10px] bg-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded border border-zinc-700 outline-none"
              value={threatLevel}
              onChange={(e) => updateData({ threatLevel: e.target.value as HashNodeData['threatLevel'] })}
            >
              <option value="unknown">Unknown</option>
              <option value="clean">Clean</option>
              <option value="suspicious">Suspicious</option>
              <option value="malicious">Malicious</option>
            </select>
            {data.vtDetections && (
              <span className="text-[10px] text-zinc-400">VT: {data.vtDetections}</span>
            )}
          </div>

          {/* File info */}
          {(data.filename || data.fileSize) && (
            <div className="text-[10px] text-zinc-400 pt-1 border-t border-zinc-700">
              {data.filename && <div className="flex items-center gap-0.5 truncate"><FileText size={10} /> {data.filename}</div>}
              {data.fileSize && <span>Size: {data.fileSize}</span>}
            </div>
          )}

          {/* Malware family */}
          {data.malwareFamily && (
            <div className="flex items-center gap-0.5 text-[10px] text-red-400">
              <Skull size={10} /> {data.malwareFamily}
            </div>
          )}
        </div>
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-orange-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-orange-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-orange-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-orange-500" />
    </>
  );
}
