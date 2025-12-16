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
  MoreHorizontal,
  Clock,
  Code,
  User,
  Globe,
  Hash,
  Key,
  Calendar,
  FileText,
  AlertTriangle,
  Shield,
  AtSign,
  Plus,
  X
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
  // Timestamp node
  datetime?: string;
  timezone?: string;
  format?: 'relative' | 'absolute' | 'both';
  showYear?: boolean;
  showMonth?: boolean;
  showDay?: boolean;
  showDayOfWeek?: boolean;
  showHour?: boolean;
  showMinute?: boolean;
  showSecond?: boolean;
  showMillisecond?: boolean;
  // Code snippet node
  code?: string;
  language?: string;
  showLineNumbers?: boolean;
  // Link node
  url?: string;
  description?: string;
  // Person node
  fullName?: string;
  aliases?: string[];
  email?: string;
  phone?: string;
  socialMedia?: { platform: string; handle: string; url?: string }[];
  avatarPath?: string;
  notes?: string;
  // Domain node
  domain?: string;
  registrar?: string;
  registeredDate?: string;
  expiryDate?: string;
  nameservers?: string[];
  ipAddresses?: string[];
  sslIssuer?: string;
  sslExpiry?: string;
  whoisPrivacy?: boolean;
  // Hash node
  hashValue?: string;
  hashType?: 'md5' | 'sha1' | 'sha256' | 'sha512' | 'ssdeep' | 'unknown';
  filename?: string;
  fileSize?: string;
  malwareFamily?: string;
  firstSeen?: string;
  threatLevel?: 'clean' | 'suspicious' | 'malicious' | 'unknown';
  vtDetections?: string;
  // Credential node
  username?: string;
  passwordHash?: string;
  source?: string;
  breachDate?: string;
  isVerified?: boolean;
  [key: string]: unknown;
}

// Code languages for syntax highlighting
const CODE_LANGUAGES = [
  'plaintext', 'javascript', 'typescript', 'python', 'bash', 'powershell',
  'json', 'yaml', 'xml', 'html', 'css', 'sql', 'regex', 'markdown',
  'java', 'c', 'cpp', 'csharp', 'go', 'rust', 'ruby', 'php', 'swift', 'kotlin'
];

// Hash types
const HASH_TYPES = ['md5', 'sha1', 'sha256', 'sha512', 'ssdeep', 'unknown'];

// Threat levels
const THREAT_LEVELS = ['clean', 'suspicious', 'malicious', 'unknown'];

// Common social media platforms
const SOCIAL_PLATFORMS = ['Twitter/X', 'Facebook', 'Instagram', 'LinkedIn', 'GitHub', 'Telegram', 'Discord', 'Reddit', 'Other'];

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
              {/* Node Type Badge */}
              <div className="flex items-center gap-2 text-xs text-zinc-500 bg-zinc-800/50 px-2 py-1 rounded">
                <span className="capitalize">{(selectedNode.data as AnyNodeData).nodeType || 'node'}</span>
              </div>

              {/* Title - Common to most nodes */}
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

              {/* Show Header - Common option */}
              <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800 -mx-2">
                <input 
                  type="checkbox" 
                  checked={showHeader}
                  onChange={(e) => handleShowHeaderChange(e.target.checked)}
                  className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm">Show Header</span>
              </label>

              {/* ==================== TIMESTAMP NODE PROPERTIES ==================== */}
              {(selectedNode.data as AnyNodeData).nodeType === 'timestamp' && (
                <div className="space-y-4 pt-2 border-t border-zinc-800">
                  <label className="flex items-center gap-2 text-xs font-medium text-amber-400 uppercase tracking-wide">
                    <Clock size={12} /> Timestamp Settings
                  </label>

                  {/* Date/Time Picker */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Date & Time</label>
                    <input
                      type="datetime-local"
                      value={(selectedNode.data as AnyNodeData).datetime?.slice(0, 16) || ''}
                      onChange={(e) => updateNode({ datetime: new Date(e.target.value).toISOString() })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Timezone */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Timezone</label>
                    <select
                      value={(selectedNode.data as AnyNodeData).timezone || 'local'}
                      onChange={(e) => updateNode({ timezone: e.target.value })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-amber-500"
                    >
                      <option value="local">Local Time</option>
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">Eastern (ET)</option>
                      <option value="America/Los_Angeles">Pacific (PT)</option>
                      <option value="Europe/London">London (GMT)</option>
                      <option value="Europe/Paris">Paris (CET)</option>
                      <option value="Asia/Tokyo">Tokyo (JST)</option>
                      <option value="Asia/Shanghai">Shanghai (CST)</option>
                    </select>
                  </div>

                  {/* Display Format */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Display Format</label>
                    <div className="grid grid-cols-3 gap-1">
                      {(['absolute', 'relative', 'both'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          onClick={() => updateNode({ format: fmt })}
                          className={clsx(
                            "p-1.5 rounded text-xs capitalize",
                            (selectedNode.data as AnyNodeData).format === fmt ? 'bg-amber-600' : 'bg-zinc-800 hover:bg-zinc-700'
                          )}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Date Components Visibility */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-2 block">Show Components</label>
                    <div className="grid grid-cols-2 gap-1">
                      {[
                        { key: 'showYear', label: 'Year' },
                        { key: 'showMonth', label: 'Month' },
                        { key: 'showDay', label: 'Day' },
                        { key: 'showDayOfWeek', label: 'Day of Week' },
                        { key: 'showHour', label: 'Hour' },
                        { key: 'showMinute', label: 'Minute' },
                        { key: 'showSecond', label: 'Second' },
                        { key: 'showMillisecond', label: 'Millisecond' },
                      ].map(({ key, label }) => (
                        <label key={key} className="flex items-center gap-1.5 text-xs cursor-pointer p-1 rounded hover:bg-zinc-800">
                          <input
                            type="checkbox"
                            checked={(selectedNode.data as AnyNodeData)[key] !== false}
                            onChange={(e) => updateNode({ [key]: e.target.checked })}
                            className="rounded bg-zinc-700 border-zinc-600 text-amber-500 focus:ring-amber-500 h-3 w-3"
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateNode({ datetime: new Date().toISOString() })}
                      className="flex-1 bg-amber-600 hover:bg-amber-500 text-white px-2 py-1.5 rounded text-xs font-medium"
                    >
                      Set to Now
                    </button>
                  </div>
                </div>
              )}

              {/* ==================== CODE SNIPPET NODE PROPERTIES ==================== */}
              {(selectedNode.data as AnyNodeData).nodeType === 'code' && (
                <div className="space-y-4 pt-2 border-t border-zinc-800">
                  <label className="flex items-center gap-2 text-xs font-medium text-emerald-400 uppercase tracking-wide">
                    <Code size={12} /> Code Settings
                  </label>

                  {/* Language */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Language</label>
                    <select
                      value={(selectedNode.data as AnyNodeData).language || 'plaintext'}
                      onChange={(e) => updateNode({ language: e.target.value })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-emerald-500"
                    >
                      {CODE_LANGUAGES.map(lang => (
                        <option key={lang} value={lang}>{lang}</option>
                      ))}
                    </select>
                  </div>

                  {/* Line Numbers */}
                  <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800 -mx-2">
                    <input 
                      type="checkbox" 
                      checked={(selectedNode.data as AnyNodeData).showLineNumbers !== false}
                      onChange={(e) => updateNode({ showLineNumbers: e.target.checked })}
                      className="rounded bg-zinc-700 border-zinc-600 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-sm">Show Line Numbers</span>
                  </label>

                  {/* Code Content */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Code</label>
                    <textarea
                      value={(selectedNode.data as AnyNodeData).code || ''}
                      onChange={(e) => updateNode({ code: e.target.value })}
                      placeholder="// Enter your code here..."
                      rows={6}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-emerald-500 resize-none"
                    />
                  </div>

                  {/* Quick Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigator.clipboard.writeText((selectedNode.data as AnyNodeData).code || '')}
                      className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-white px-2 py-1.5 rounded text-xs font-medium"
                    >
                      📋 Copy Code
                    </button>
                  </div>
                </div>
              )}

              {/* ==================== LINK NODE PROPERTIES ==================== */}
              {(selectedNode.data as AnyNodeData).nodeType === 'link' && (
                <div className="space-y-4 pt-2 border-t border-zinc-800">
                  <label className="flex items-center gap-2 text-xs font-medium text-blue-400 uppercase tracking-wide">
                    <Link size={12} /> Link Settings
                  </label>

                  {/* URL */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">URL</label>
                    <input
                      type="url"
                      value={(selectedNode.data as AnyNodeData).url || ''}
                      onChange={(e) => updateNode({ url: e.target.value })}
                      placeholder="https://example.com"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Description</label>
                    <textarea
                      value={(selectedNode.data as AnyNodeData).description || ''}
                      onChange={(e) => updateNode({ description: e.target.value })}
                      placeholder="Brief description..."
                      rows={2}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500 resize-none"
                    />
                  </div>

                  {/* Open Link */}
                  {(selectedNode.data as AnyNodeData).url && (
                    <button
                      onClick={() => window.open((selectedNode.data as AnyNodeData).url, '_blank')}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white px-2 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1"
                    >
                      <Globe size={12} /> Open Link
                    </button>
                  )}
                </div>
              )}

              {/* ==================== PERSON NODE PROPERTIES ==================== */}
              {(selectedNode.data as AnyNodeData).nodeType === 'person' && (
                <div className="space-y-4 pt-2 border-t border-zinc-800">
                  <label className="flex items-center gap-2 text-xs font-medium text-green-400 uppercase tracking-wide">
                    <User size={12} /> Person Details
                  </label>

                  {/* Full Name */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Full Name</label>
                    <input
                      type="text"
                      value={(selectedNode.data as AnyNodeData).fullName || ''}
                      onChange={(e) => updateNode({ fullName: e.target.value })}
                      placeholder="John Doe"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-green-500"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Email</label>
                    <input
                      type="email"
                      value={(selectedNode.data as AnyNodeData).email || ''}
                      onChange={(e) => updateNode({ email: e.target.value })}
                      placeholder="email@example.com"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-green-500"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Phone</label>
                    <input
                      type="tel"
                      value={(selectedNode.data as AnyNodeData).phone || ''}
                      onChange={(e) => updateNode({ phone: e.target.value })}
                      placeholder="+1 234 567 8900"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-green-500"
                    />
                  </div>

                  {/* Aliases */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Aliases (comma separated)</label>
                    <input
                      type="text"
                      value={((selectedNode.data as AnyNodeData).aliases || []).join(', ')}
                      onChange={(e) => updateNode({ aliases: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                      placeholder="nickname1, nickname2"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-green-500"
                    />
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Notes</label>
                    <textarea
                      value={(selectedNode.data as AnyNodeData).notes || ''}
                      onChange={(e) => updateNode({ notes: e.target.value })}
                      placeholder="Additional notes..."
                      rows={3}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-green-500 resize-none"
                    />
                  </div>
                </div>
              )}

              {/* ==================== DOMAIN NODE PROPERTIES ==================== */}
              {(selectedNode.data as AnyNodeData).nodeType === 'domain' && (
                <div className="space-y-4 pt-2 border-t border-zinc-800">
                  <label className="flex items-center gap-2 text-xs font-medium text-purple-400 uppercase tracking-wide">
                    <Globe size={12} /> Domain Details
                  </label>

                  {/* Domain */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Domain</label>
                    <input
                      type="text"
                      value={(selectedNode.data as AnyNodeData).domain || ''}
                      onChange={(e) => updateNode({ domain: e.target.value })}
                      placeholder="example.com"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  {/* Registrar */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Registrar</label>
                    <input
                      type="text"
                      value={(selectedNode.data as AnyNodeData).registrar || ''}
                      onChange={(e) => updateNode({ registrar: e.target.value })}
                      placeholder="GoDaddy, Namecheap..."
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  {/* Registration Date */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Registered Date</label>
                    <input
                      type="date"
                      value={(selectedNode.data as AnyNodeData).registeredDate || ''}
                      onChange={(e) => updateNode({ registeredDate: e.target.value })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  {/* Expiry Date */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Expiry Date</label>
                    <input
                      type="date"
                      value={(selectedNode.data as AnyNodeData).expiryDate || ''}
                      onChange={(e) => updateNode({ expiryDate: e.target.value })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  {/* IP Addresses */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">IP Addresses (comma separated)</label>
                    <input
                      type="text"
                      value={((selectedNode.data as AnyNodeData).ipAddresses || []).join(', ')}
                      onChange={(e) => updateNode({ ipAddresses: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                      placeholder="192.168.1.1, 10.0.0.1"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  {/* Nameservers */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Nameservers (comma separated)</label>
                    <input
                      type="text"
                      value={((selectedNode.data as AnyNodeData).nameservers || []).join(', ')}
                      onChange={(e) => updateNode({ nameservers: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                      placeholder="ns1.example.com, ns2.example.com"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  {/* WHOIS Privacy */}
                  <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800 -mx-2">
                    <input 
                      type="checkbox" 
                      checked={(selectedNode.data as AnyNodeData).whoisPrivacy || false}
                      onChange={(e) => updateNode({ whoisPrivacy: e.target.checked })}
                      className="rounded bg-zinc-700 border-zinc-600 text-purple-600 focus:ring-purple-500"
                    />
                    <span className="text-sm">WHOIS Privacy Enabled</span>
                  </label>

                  {/* WHOIS Lookup */}
                  {(selectedNode.data as AnyNodeData).domain && (
                    <button
                      onClick={() => window.open(`https://who.is/whois/${(selectedNode.data as AnyNodeData).domain}`, '_blank')}
                      className="w-full bg-purple-600 hover:bg-purple-500 text-white px-2 py-1.5 rounded text-xs font-medium"
                    >
                      🔍 WHOIS Lookup
                    </button>
                  )}
                </div>
              )}

              {/* ==================== HASH NODE PROPERTIES ==================== */}
              {(selectedNode.data as AnyNodeData).nodeType === 'hash' && (
                <div className="space-y-4 pt-2 border-t border-zinc-800">
                  <label className="flex items-center gap-2 text-xs font-medium text-orange-400 uppercase tracking-wide">
                    <Hash size={12} /> Hash Details
                  </label>

                  {/* Hash Value */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Hash Value</label>
                    <input
                      type="text"
                      value={(selectedNode.data as AnyNodeData).hashValue || ''}
                      onChange={(e) => updateNode({ hashValue: e.target.value })}
                      placeholder="Enter hash value..."
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  {/* Hash Type */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Hash Type</label>
                    <select
                      value={(selectedNode.data as AnyNodeData).hashType || 'unknown'}
                      onChange={(e) => updateNode({ hashType: e.target.value as any })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-orange-500"
                    >
                      {HASH_TYPES.map(type => (
                        <option key={type} value={type}>{type.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>

                  {/* Filename */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Filename</label>
                    <input
                      type="text"
                      value={(selectedNode.data as AnyNodeData).filename || ''}
                      onChange={(e) => updateNode({ filename: e.target.value })}
                      placeholder="malware.exe"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  {/* File Size */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">File Size</label>
                    <input
                      type="text"
                      value={(selectedNode.data as AnyNodeData).fileSize || ''}
                      onChange={(e) => updateNode({ fileSize: e.target.value })}
                      placeholder="1.5 MB"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  {/* Threat Level */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Threat Level</label>
                    <div className="grid grid-cols-2 gap-1">
                      {THREAT_LEVELS.map((level) => (
                        <button
                          key={level}
                          onClick={() => updateNode({ threatLevel: level as any })}
                          className={clsx(
                            "p-1.5 rounded text-xs capitalize",
                            (selectedNode.data as AnyNodeData).threatLevel === level
                              ? level === 'clean' ? 'bg-green-600' 
                                : level === 'suspicious' ? 'bg-yellow-600'
                                : level === 'malicious' ? 'bg-red-600'
                                : 'bg-gray-600'
                              : 'bg-zinc-800 hover:bg-zinc-700'
                          )}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Malware Family */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Malware Family</label>
                    <input
                      type="text"
                      value={(selectedNode.data as AnyNodeData).malwareFamily || ''}
                      onChange={(e) => updateNode({ malwareFamily: e.target.value })}
                      placeholder="Emotet, Trickbot..."
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  {/* VT Detections */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">VT Detections</label>
                    <input
                      type="text"
                      value={(selectedNode.data as AnyNodeData).vtDetections || ''}
                      onChange={(e) => updateNode({ vtDetections: e.target.value })}
                      placeholder="32/72"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  {/* VirusTotal Lookup */}
                  {(selectedNode.data as AnyNodeData).hashValue && (
                    <button
                      onClick={() => window.open(`https://www.virustotal.com/gui/search/${(selectedNode.data as AnyNodeData).hashValue}`, '_blank')}
                      className="w-full bg-orange-600 hover:bg-orange-500 text-white px-2 py-1.5 rounded text-xs font-medium"
                    >
                      🔍 Search VirusTotal
                    </button>
                  )}
                </div>
              )}

              {/* ==================== CREDENTIAL NODE PROPERTIES ==================== */}
              {(selectedNode.data as AnyNodeData).nodeType === 'credential' && (
                <div className="space-y-4 pt-2 border-t border-zinc-800">
                  <label className="flex items-center gap-2 text-xs font-medium text-rose-400 uppercase tracking-wide">
                    <Key size={12} /> Credential Details
                  </label>

                  {/* Username */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Username</label>
                    <input
                      type="text"
                      value={(selectedNode.data as AnyNodeData).username || ''}
                      onChange={(e) => updateNode({ username: e.target.value })}
                      placeholder="user@example.com"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Email</label>
                    <input
                      type="email"
                      value={(selectedNode.data as AnyNodeData).email || ''}
                      onChange={(e) => updateNode({ email: e.target.value })}
                      placeholder="email@example.com"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* Password Hash */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Password Hash</label>
                    <input
                      type="text"
                      value={(selectedNode.data as AnyNodeData).passwordHash || ''}
                      onChange={(e) => updateNode({ passwordHash: e.target.value })}
                      placeholder="$2a$10$..."
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* Hash Type */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Hash Type</label>
                    <select
                      value={(selectedNode.data as AnyNodeData).hashType || ''}
                      onChange={(e) => updateNode({ hashType: e.target.value as any })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-rose-500"
                    >
                      <option value="">Unknown</option>
                      <option value="bcrypt">bcrypt</option>
                      <option value="md5">MD5</option>
                      <option value="sha1">SHA-1</option>
                      <option value="sha256">SHA-256</option>
                      <option value="ntlm">NTLM</option>
                      <option value="plaintext">Plaintext</option>
                    </select>
                  </div>

                  {/* Source */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Source / Breach</label>
                    <input
                      type="text"
                      value={(selectedNode.data as AnyNodeData).source || ''}
                      onChange={(e) => updateNode({ source: e.target.value })}
                      placeholder="LinkedIn 2012, Adobe..."
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* Breach Date */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Breach Date</label>
                    <input
                      type="date"
                      value={(selectedNode.data as AnyNodeData).breachDate || ''}
                      onChange={(e) => updateNode({ breachDate: e.target.value })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* Verified */}
                  <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800 -mx-2">
                    <input 
                      type="checkbox" 
                      checked={(selectedNode.data as AnyNodeData).isVerified || false}
                      onChange={(e) => updateNode({ isVerified: e.target.checked })}
                      className="rounded bg-zinc-700 border-zinc-600 text-rose-600 focus:ring-rose-500"
                    />
                    <span className="text-sm">Verified Credential</span>
                  </label>

                  {/* HIBP Lookup */}
                  {(selectedNode.data as AnyNodeData).email && (
                    <button
                      onClick={() => window.open(`https://haveibeenpwned.com/account/${(selectedNode.data as AnyNodeData).email}`, '_blank')}
                      className="w-full bg-rose-600 hover:bg-rose-500 text-white px-2 py-1.5 rounded text-xs font-medium"
                    >
                      🔍 Check HIBP
                    </button>
                  )}
                </div>
              )}

              {/* ==================== IMAGE NODE PROPERTIES ==================== */}
              {(selectedNode.data as AnyNodeData).nodeType === 'image' && (
                <div className="space-y-4 pt-2 border-t border-zinc-800">
                  <label className="flex items-center gap-2 text-xs font-medium text-cyan-400 uppercase tracking-wide">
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
                      className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 p-2 rounded text-xs font-medium"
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

              {/* ==================== NOTE NODE PROPERTIES ==================== */}
              {((selectedNode.data as AnyNodeData).nodeType === 'note' || !(selectedNode.data as AnyNodeData).nodeType) && (
                <>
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

                  {/* Actions for Note nodes */}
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
                </>
              )}

              {/* ==================== APPEARANCE (Common to all) ==================== */}
              <div className="pt-2 border-t border-zinc-800">
                <label className="flex items-center gap-2 text-xs font-medium mb-2 text-zinc-400 uppercase tracking-wide">
                  <Palette size={12} /> Appearance
                </label>

                {/* Fill Color */}
                <div className="mb-3">
                  <label className="text-xs text-zinc-500 mb-1 block">Fill Color</label>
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
                <div className="mb-3">
                  <label className="text-xs text-zinc-500 mb-1 block">Border Color</label>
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
                  <label className="text-xs text-zinc-500 mb-1 block">Border Width</label>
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
              </div>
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
