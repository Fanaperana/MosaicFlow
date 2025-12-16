import { useState, useEffect, useRef } from 'react';
import { useReactFlow, Edge, Node } from '@xyflow/react';
import { HexColorPicker } from 'react-colorful';
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown,
  ChevronUp,
  Image as ImageIcon, 
  Link, 
  Trash2,
  ArrowRight, 
  Minus, 
  Activity,
  Eye,
  Edit3,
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
  Lock,
  Unlock,
  Move,
  Maximize2,
  Info,
  FileCode
} from 'lucide-react';
import { open } from '@tauri-apps/plugin-dialog';
import { convertFileSrc } from '@tauri-apps/api/core';
import clsx from 'clsx';
import { JsonEditor } from './editor';
import { 
  STORAGE_KEYS, 
  DEFAULT_RENDER_STYLES, 
  AVAILABLE_RENDER_TAGS, 
  AVAILABLE_CSS_PROPERTIES 
} from '../config/constants';
import { setStorageItem, getStorageItem } from '../services/storage';

// Generic node data type
interface AnyNodeData {
  nodeType?: string;
  title?: string;
  content?: string;
  color?: string;
  backgroundColor?: string;
  backgroundOpacity?: number; // 0-100
  foregroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  showHeader?: boolean;
  viewMode?: 'edit' | 'preview';
  imagePath?: string;
  // Text styling
  fontFamily?: string;
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  // Node lock settings
  positionLocked?: boolean;
  sizeLocked?: boolean;
  // Timestamp node
  datetime?: string;
  timezone?: string;
  format?: 'relative' | 'absolute' | 'both';
  displayMode?: 'single' | 'multi';
  fontSize?: number;
  showRelativeTime?: boolean;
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
  // Markdown styles
  markdownStyles?: {
    fontFamily?: string;
    fontSize?: number;
    headingColor?: string;
    textColor?: string;
    linkColor?: string;
    codeBackground?: string;
    lineHeight?: number;
  };
  // Custom render styles (JSON-based CSS for HTML tags in markdown preview)
  renderStyles?: Record<string, Record<string, string>>;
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

// Font family options for markdown styling
const FONT_FAMILIES = [
  { value: 'inherit', label: 'Default' },
  { value: 'ui-sans-serif, system-ui, sans-serif', label: 'System Sans' },
  { value: 'ui-serif, Georgia, serif', label: 'Serif' },
  { value: 'ui-monospace, monospace', label: 'Monospace' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: 'Inter, sans-serif', label: 'Inter' },
];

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
  const [foregroundColor, setForegroundColor] = useState('#f59e0b');
  const [borderColor, setBorderColor] = useState('#333333');
  const [borderWidth, setBorderWidth] = useState(1);
  const [showHeader, setShowHeader] = useState(true);
  const [title, setTitle] = useState('');
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('preview');
  const [activeColorPicker, setActiveColorPicker] = useState<'fill' | 'foreground' | 'border' | 'stroke' | 'headingColor' | 'textColor' | 'linkColor' | 'codeBackground' | null>(null);
  
  // Markdown styles state
  const [mdFontFamily, setMdFontFamily] = useState('inherit');
  const [mdFontSize, setMdFontSize] = useState(14);
  const [mdHeadingColor, setMdHeadingColor] = useState('#ffffff');
  const [mdTextColor, setMdTextColor] = useState('#d4d4d4');
  const [mdLinkColor, setMdLinkColor] = useState('#60a5fa');
  const [mdCodeBackground, setMdCodeBackground] = useState('#27272a');
  const [mdLineHeight, setMdLineHeight] = useState(1.6);
  
  // Node Settings accordion state
  const [nodeSettingsOpen, setNodeSettingsOpen] = useState(false);
  
  // Render Styles accordion state
  const [renderStylesOpen, setRenderStylesOpen] = useState(false);
  const [renderStylesJson, setRenderStylesJson] = useState('');
  const [renderStylesError, setRenderStylesError] = useState<string | null>(null);
  const [showStylesInfo, setShowStylesInfo] = useState(false);
  
  // Node position and size state (synced with selectedNode)
  const [nodeX, setNodeX] = useState(0);
  const [nodeY, setNodeY] = useState(0);
  const [nodeWidth, setNodeWidth] = useState(200);
  const [nodeHeight, setNodeHeight] = useState(100);
  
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
      setForegroundColor(data.foregroundColor || '#f59e0b');
      setBorderColor(data.borderColor || '#333333');
      setBorderWidth(data.borderWidth ?? 1);
      setShowHeader(data.showHeader ?? true);
      setTitle(data.title || '');
      setViewMode(data.viewMode || 'preview');
      
      // Sync markdown styles
      const mdStyles = data.markdownStyles || {};
      setMdFontFamily(mdStyles.fontFamily || 'inherit');
      setMdFontSize(mdStyles.fontSize || 14);
      setMdHeadingColor(mdStyles.headingColor || '#ffffff');
      setMdTextColor(mdStyles.textColor || '#d4d4d4');
      setMdLinkColor(mdStyles.linkColor || '#60a5fa');
      setMdCodeBackground(mdStyles.codeBackground || '#27272a');
      setMdLineHeight(mdStyles.lineHeight || 1.6);
      
      // Sync render styles
      const existingRenderStyles = data.renderStyles || getStorageItem<Record<string, Record<string, string>>>(STORAGE_KEYS.defaultRenderStyles, DEFAULT_RENDER_STYLES);
      setRenderStylesJson(JSON.stringify(existingRenderStyles, null, 2));
      setRenderStylesError(null);
    } else if (!selectedNode) {
      lastNodeIdRef.current = null;
    }
  }, [selectedNode?.id]);

  // Sync position and size whenever selectedNode updates (including position/size changes)
  useEffect(() => {
    if (selectedNode) {
      setNodeX(Math.round(selectedNode.position.x));
      setNodeY(Math.round(selectedNode.position.y));
      setNodeWidth(Math.round(selectedNode.measured?.width || selectedNode.width || 200));
      setNodeHeight(Math.round(selectedNode.measured?.height || selectedNode.height || 100));
    }
  }, [selectedNode?.position.x, selectedNode?.position.y, selectedNode?.measured?.width, selectedNode?.measured?.height, selectedNode?.width, selectedNode?.height]);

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

  const handleForegroundColorChange = (newColor: string) => {
    setForegroundColor(newColor);
    updateNode({ foregroundColor: newColor });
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

  // Markdown styles update helper
  const updateMarkdownStyles = (styleUpdate: Record<string, unknown>) => {
    const currentData = selectedNode?.data as AnyNodeData;
    const currentStyles = currentData?.markdownStyles || {};
    updateNode({ 
      markdownStyles: { ...currentStyles, ...styleUpdate } 
    });
  };

  const handleMdFontFamilyChange = (fontFamily: string) => {
    setMdFontFamily(fontFamily);
    updateMarkdownStyles({ fontFamily });
  };

  const handleMdFontSizeChange = (fontSize: number) => {
    setMdFontSize(fontSize);
    updateMarkdownStyles({ fontSize });
  };

  const handleMdHeadingColorChange = (headingColor: string) => {
    setMdHeadingColor(headingColor);
    updateMarkdownStyles({ headingColor });
  };

  const handleMdTextColorChange = (textColor: string) => {
    setMdTextColor(textColor);
    updateMarkdownStyles({ textColor });
  };

  const handleMdLinkColorChange = (linkColor: string) => {
    setMdLinkColor(linkColor);
    updateMarkdownStyles({ linkColor });
  };

  const handleMdCodeBackgroundChange = (codeBackground: string) => {
    setMdCodeBackground(codeBackground);
    updateMarkdownStyles({ codeBackground });
  };

  const handleMdLineHeightChange = (lineHeight: number) => {
    setMdLineHeight(lineHeight);
    updateMarkdownStyles({ lineHeight });
  };

  // Render styles handlers
  const handleRenderStylesChange = (jsonStr: string) => {
    setRenderStylesJson(jsonStr);
    try {
      const parsed = JSON.parse(jsonStr);
      // Validate it's an object with valid structure
      if (typeof parsed === 'object' && parsed !== null) {
        setRenderStylesError(null);
        updateNode({ renderStyles: parsed });
      } else {
        setRenderStylesError('Must be a valid JSON object');
      }
    } catch {
      setRenderStylesError('Invalid JSON syntax');
    }
  };

  const handleSetAsDefaultRenderStyles = () => {
    try {
      const parsed = JSON.parse(renderStylesJson);
      setStorageItem(STORAGE_KEYS.defaultRenderStyles, parsed);
      alert('Render styles saved as default for future note nodes!');
    } catch {
      alert('Cannot save: Invalid JSON');
    }
  };

  const handleResetRenderStyles = () => {
    const defaultStyles = DEFAULT_RENDER_STYLES;
    setRenderStylesJson(JSON.stringify(defaultStyles, null, 2));
    setRenderStylesError(null);
    updateNode({ renderStyles: defaultStyles });
  };

  const handleViewModeChange = (mode: 'edit' | 'preview') => {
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
        "absolute top-0 right-0 h-full bg-zinc-900 border-l border-zinc-800 shadow-2xl z-50 transition-all duration-300",
        isOpen ? "w-72" : "w-0 border-l-0"
      )}
    >
      {/* Toggle Button - positioned outside when collapsed */}
      <button 
        onClick={onToggle}
        className={clsx(
          "absolute top-1/2 -translate-y-1/2 bg-zinc-800 border border-zinc-700 rounded-full p-1.5 hover:bg-zinc-700 z-10 transition-all",
          isOpen ? "-left-3" : "-left-8"
        )}
        title={isOpen ? "Collapse panel (⌘/Ctrl + P)" : "Expand panel (⌘/Ctrl + P)"}
      >
        {isOpen ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {isOpen && (
        <div className="h-full overflow-y-auto overflow-x-hidden p-2 text-zinc-200 scrollbar-thin">
          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-zinc-800">
            <h3 className="font-medium text-[10px] uppercase tracking-wider text-zinc-500">
              {selectedNode ? 'Node' : selectedEdge ? 'Edge' : 'Properties'}
            </h3>
            {(selectedNode || selectedEdge) && (
              <button 
                onClick={deleteSelected}
                className="text-red-400 hover:text-red-300 p-0.5 rounded hover:bg-zinc-800"
                title="Delete selected element"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>

          {!selectedNode && !selectedEdge && (
            <p className="text-zinc-500 text-xs">Select a node or edge to edit its properties.</p>
          )}

          {selectedNode && (
            <div className="space-y-2">
              {/* Node Type Badge */}
              <div className="inline-flex items-center gap-1 text-[9px] text-zinc-500 bg-zinc-800/50 px-1.5 py-0.5 rounded">
                <span className="capitalize">{(selectedNode.data as AnyNodeData).nodeType || 'node'}</span>
              </div>

              {/* Title - Common to most nodes */}
              <div>
                <label className="flex items-center gap-1 text-[9px] font-medium mb-0.5 text-zinc-500 uppercase tracking-wide">
                  <Type size={9} /> Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Node title..."
                  className="w-full bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-[11px] focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Show Header - Common option */}
              <label className="flex items-center gap-1.5 cursor-pointer py-0.5 px-1.5 rounded hover:bg-zinc-800 -mx-1.5">
                <input 
                  type="checkbox" 
                  checked={showHeader}
                  onChange={(e) => handleShowHeaderChange(e.target.checked)}
                  className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500 h-2.5 w-2.5"
                />
                <span className="text-[10px]">Show Header</span>
              </label>

              {/* ==================== TIMESTAMP NODE PROPERTIES ==================== */}
              {(selectedNode.data as AnyNodeData).nodeType === 'timestamp' && (
                <div className="space-y-3 pt-2 border-t border-zinc-800">
                  <label className="flex items-center gap-1.5 text-[10px] font-medium text-amber-400 uppercase tracking-wide">
                    <Clock size={10} /> Timestamp Settings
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

                  {/* Display Mode (Single/Multi line) */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Layout</label>
                    <div className="grid grid-cols-2 gap-1">
                      {(['single', 'multi'] as const).map((mode) => (
                        <button
                          key={mode}
                          onClick={() => updateNode({ displayMode: mode })}
                          className={clsx(
                            "p-1.5 rounded text-xs",
                            (selectedNode.data as AnyNodeData).displayMode === mode || 
                            (mode === 'multi' && !(selectedNode.data as AnyNodeData).displayMode) 
                              ? 'bg-amber-600' 
                              : 'bg-zinc-800 hover:bg-zinc-700'
                          )}
                        >
                          {mode === 'single' ? 'Single Line' : 'Multi Line'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Font Size */}
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Font Size</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="10"
                        max="24"
                        step="1"
                        value={(selectedNode.data as AnyNodeData).fontSize ?? 14}
                        onChange={(e) => updateNode({ fontSize: parseInt(e.target.value) })}
                        className="flex-1"
                      />
                      <span className="text-xs text-zinc-400 w-8">{(selectedNode.data as AnyNodeData).fontSize ?? 14}px</span>
                    </div>
                  </div>

                  {/* Show Relative Time */}
                  <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-zinc-800 -mx-2">
                    <input 
                      type="checkbox" 
                      checked={(selectedNode.data as AnyNodeData).showRelativeTime ?? false}
                      onChange={(e) => updateNode({ showRelativeTime: e.target.checked })}
                      className="rounded bg-zinc-700 border-zinc-600 text-amber-600 focus:ring-amber-500"
                    />
                    <span className="text-sm">Show Relative Time</span>
                  </label>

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
                    <label className="flex items-center gap-1 text-[9px] font-medium mb-1 text-zinc-500 uppercase tracking-wide">
                      <Eye size={9} /> View Mode
                    </label>
                    <div className="grid grid-cols-2 gap-0.5">
                      <button 
                        onClick={() => handleViewModeChange('edit')}
                        className={clsx(
                          "p-1 rounded text-[10px] flex items-center justify-center gap-0.5",
                          viewMode === 'edit' ? 'bg-blue-600' : 'bg-zinc-800 hover:bg-zinc-700'
                        )}
                      >
                        <Edit3 size={10} /> Edit
                      </button>
                      <button 
                        onClick={() => handleViewModeChange('preview')}
                        className={clsx(
                          "p-1 rounded text-[10px] flex items-center justify-center gap-0.5",
                          viewMode === 'preview' ? 'bg-blue-600' : 'bg-zinc-800 hover:bg-zinc-700'
                        )}
                      >
                        <Eye size={10} /> View
                      </button>
                    </div>
                  </div>

                  {/* Actions for Note nodes */}
                  <div className="pt-1.5 border-t border-zinc-800">
                    <label className="flex items-center gap-1 text-[9px] font-medium mb-1 text-zinc-500 uppercase tracking-wide">
                      <MoreHorizontal size={9} /> Actions
                    </label>
                    <div className="grid grid-cols-2 gap-1">
                      <button 
                        onClick={addImageToNode}
                        className="flex items-center justify-center gap-0.5 bg-zinc-800 hover:bg-zinc-700 p-1 rounded text-[10px]"
                      >
                        <ImageIcon size={10} /> Image
                      </button>
                      <button 
                        onClick={addLinkToNode}
                        className="flex items-center justify-center gap-0.5 bg-zinc-800 hover:bg-zinc-700 p-1 rounded text-[10px]"
                      >
                        <Link size={10} /> Link
                      </button>
                    </div>
                  </div>

                  {/* Markdown Styling */}
                  <div className="pt-1.5 border-t border-zinc-800">
                    <label className="flex items-center gap-1 text-[9px] font-medium mb-1 text-zinc-500 uppercase tracking-wide">
                      <Type size={9} /> Markdown Style
                    </label>
                    
                    {/* Font Family */}
                    <div className="mb-2">
                      <label className="text-[9px] text-zinc-500 mb-0.5 block">Font</label>
                      <select
                        value={mdFontFamily}
                        onChange={(e) => handleMdFontFamilyChange(e.target.value)}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded px-1.5 py-1 text-[10px] text-zinc-200"
                      >
                        {FONT_FAMILIES.map((font) => (
                          <option key={font.value} value={font.value}>
                            {font.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Font Size & Line Height */}
                    <div className="grid grid-cols-2 gap-1.5 mb-2">
                      <div>
                        <label className="text-[9px] text-zinc-500 mb-0.5 block">Size</label>
                        <input
                          type="number"
                          min={8}
                          max={24}
                          value={mdFontSize}
                          onChange={(e) => handleMdFontSizeChange(Number(e.target.value))}
                          className="w-full bg-zinc-800 border border-zinc-700 rounded px-1.5 py-1 text-[10px] text-zinc-200"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-zinc-500 mb-0.5 block">Line H.</label>
                        <input
                          type="number"
                          min={1}
                          max={3}
                          step={0.1}
                          value={mdLineHeight}
                          onChange={(e) => handleMdLineHeightChange(Number(e.target.value))}
                          className="w-full bg-zinc-800 border border-zinc-700 rounded px-1.5 py-1 text-[10px] text-zinc-200"
                        />
                      </div>
                    </div>

                    {/* Text Color */}
                    <div className="mb-2">
                      <label className="text-[9px] text-zinc-500 mb-0.5 block">Text Color</label>
                      <div 
                        className="w-full h-6 rounded border border-zinc-700 cursor-pointer flex items-center px-1.5 gap-1.5"
                        onClick={() => setActiveColorPicker(activeColorPicker === 'textColor' ? null : 'textColor')}
                      >
                        <div className="w-4 h-4 rounded" style={{ backgroundColor: mdTextColor }} />
                        <span className="text-[10px] text-zinc-400">{mdTextColor}</span>
                      </div>
                      {activeColorPicker === 'textColor' && (
                        <div className="mt-2">
                          <HexColorPicker color={mdTextColor} onChange={handleMdTextColorChange} className="!w-full" />
                        </div>
                      )}
                    </div>

                    {/* Heading Color */}
                    <div className="mb-2">
                      <label className="text-[9px] text-zinc-500 mb-0.5 block">Heading Color</label>
                      <div 
                        className="w-full h-6 rounded border border-zinc-700 cursor-pointer flex items-center px-1.5 gap-1.5"
                        onClick={() => setActiveColorPicker(activeColorPicker === 'headingColor' ? null : 'headingColor')}
                      >
                        <div className="w-4 h-4 rounded" style={{ backgroundColor: mdHeadingColor }} />
                        <span className="text-[10px] text-zinc-400">{mdHeadingColor}</span>
                      </div>
                      {activeColorPicker === 'headingColor' && (
                        <div className="mt-2">
                          <HexColorPicker color={mdHeadingColor} onChange={handleMdHeadingColorChange} className="!w-full" />
                        </div>
                      )}
                    </div>

                    {/* Link Color */}
                    <div className="mb-2">
                      <label className="text-[9px] text-zinc-500 mb-0.5 block">Link Color</label>
                      <div 
                        className="w-full h-6 rounded border border-zinc-700 cursor-pointer flex items-center px-1.5 gap-1.5"
                        onClick={() => setActiveColorPicker(activeColorPicker === 'linkColor' ? null : 'linkColor')}
                      >
                        <div className="w-4 h-4 rounded" style={{ backgroundColor: mdLinkColor }} />
                        <span className="text-[10px] text-zinc-400">{mdLinkColor}</span>
                      </div>
                      {activeColorPicker === 'linkColor' && (
                        <div className="mt-2">
                          <HexColorPicker color={mdLinkColor} onChange={handleMdLinkColorChange} className="!w-full" />
                        </div>
                      )}
                    </div>

                    {/* Code Background */}
                    <div className="mb-2">
                      <label className="text-[9px] text-zinc-500 mb-0.5 block">Code Background</label>
                      <div 
                        className="w-full h-6 rounded border border-zinc-700 cursor-pointer flex items-center px-1.5 gap-1.5"
                        onClick={() => setActiveColorPicker(activeColorPicker === 'codeBackground' ? null : 'codeBackground')}
                      >
                        <div className="w-4 h-4 rounded" style={{ backgroundColor: mdCodeBackground }} />
                        <span className="text-[10px] text-zinc-400">{mdCodeBackground}</span>
                      </div>
                      {activeColorPicker === 'codeBackground' && (
                        <div className="mt-2">
                          <HexColorPicker color={mdCodeBackground} onChange={handleMdCodeBackgroundChange} className="!w-full" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ==================== RENDER STYLES (Collapsible) ==================== */}
                  <div className="pt-1.5 border-t border-zinc-800">
                    <div className="w-full flex items-center justify-between py-1 text-[9px] font-medium text-zinc-500 uppercase tracking-wide">
                      <span 
                        className="flex items-center gap-1 cursor-pointer hover:text-zinc-300 flex-1"
                        onClick={() => setRenderStylesOpen(!renderStylesOpen)}
                      >
                        <FileCode size={9} /> Render Styles
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowStylesInfo(!showStylesInfo);
                          }}
                          className="p-0.5 rounded hover:bg-zinc-700"
                          title="Show available tags and properties"
                        >
                          <Info size={10} className="text-zinc-400 hover:text-blue-400" />
                        </button>
                        <span 
                          className="cursor-pointer hover:text-zinc-300"
                          onClick={() => setRenderStylesOpen(!renderStylesOpen)}
                        >
                          {renderStylesOpen ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                        </span>
                      </div>
                    </div>

                    {/* Info Panel */}
                    {showStylesInfo && (
                      <div className="mb-2 p-2 bg-zinc-800/80 rounded border border-zinc-700 text-[9px]">
                        <div className="mb-2">
                          <span className="font-medium text-zinc-300">Available Tags:</span>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {AVAILABLE_RENDER_TAGS.map((tag) => (
                              <span key={tag} className="px-1 py-0.5 bg-zinc-700 rounded text-zinc-400">{tag}</span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium text-zinc-300">CSS Properties:</span>
                          <div className="mt-1 flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                            {AVAILABLE_CSS_PROPERTIES.map((prop) => (
                              <span key={prop} className="px-1 py-0.5 bg-blue-900/30 rounded text-blue-300">{prop}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {renderStylesOpen && (
                      <div className="space-y-2 pt-1">
                        <p className="text-[8px] text-zinc-500">
                          Define CSS styles for HTML tags in markdown preview mode.
                        </p>
                        
                        {/* JSON Editor */}
                        <JsonEditor
                          value={renderStylesJson}
                          onChange={handleRenderStylesChange}
                          rows={12}
                          placeholder='{"h1": {"font-size": "1.5em"}}'
                          hasError={!!renderStylesError}
                        />
                        
                        {renderStylesError && (
                          <p className="text-[8px] text-red-400">{renderStylesError}</p>
                        )}
                        
                        {/* Actions */}
                        <div className="flex gap-1">
                          <button
                            onClick={handleSetAsDefaultRenderStyles}
                            disabled={!!renderStylesError}
                            className="flex-1 text-[9px] px-2 py-1 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 disabled:text-zinc-500 rounded flex items-center justify-center gap-1"
                            title="Save these styles as default for all new note nodes"
                          >
                            Set as Default
                          </button>
                          <button
                            onClick={handleResetRenderStyles}
                            className="flex-1 text-[9px] px-2 py-1 bg-zinc-700 hover:bg-zinc-600 rounded"
                            title="Reset to built-in defaults"
                          >
                            Reset
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* ==================== APPEARANCE (Common to all) ==================== */}
              <div className="pt-1.5 border-t border-zinc-800">
                <label className="flex items-center gap-1 text-[9px] font-medium mb-1.5 text-zinc-500 uppercase tracking-wide">
                  <Palette size={9} /> Appearance
                </label>

                {/* Fill Color */}
                <div className="mb-2">
                  <label className="text-[9px] text-zinc-500 mb-0.5 block">Fill</label>
                  <div 
                    className="w-full h-6 rounded border border-zinc-700 cursor-pointer flex items-center px-1.5 gap-1.5"
                    onClick={() => setActiveColorPicker(activeColorPicker === 'fill' ? null : 'fill')}
                  >
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: color }} />
                    <span className="text-[10px] text-zinc-400">{color}</span>
                  </div>
                  {activeColorPicker === 'fill' && (
                    <div className="mt-2">
                      <HexColorPicker color={color} onChange={handleColorChange} className="!w-full" />
                    </div>
                  )}
                </div>

                {/* Background Opacity */}
                <div className="mb-2">
                  <label className="text-[9px] text-zinc-500 mb-0.5 block">Opacity</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={(selectedNode.data as AnyNodeData).backgroundOpacity ?? 100}
                      onChange={(e) => updateNode({ backgroundOpacity: parseInt(e.target.value) })}
                      className="flex-1 h-1"
                    />
                    <span className="text-[9px] text-zinc-400 w-6">{(selectedNode.data as AnyNodeData).backgroundOpacity ?? 100}%</span>
                  </div>
                </div>

                {/* Foreground Color - Only for certain node types */}
                {(selectedNode.data as AnyNodeData).nodeType === 'timestamp' && (
                  <div className="mb-2">
                    <label className="text-[9px] text-zinc-500 mb-0.5 block">Text</label>
                    <div 
                      className="w-full h-6 rounded border border-zinc-700 cursor-pointer flex items-center px-1.5 gap-1.5"
                      onClick={() => setActiveColorPicker(activeColorPicker === 'foreground' ? null : 'foreground')}
                    >
                      <div className="w-4 h-4 rounded" style={{ backgroundColor: foregroundColor }} />
                      <span className="text-[10px] text-zinc-400">{foregroundColor}</span>
                    </div>
                    {activeColorPicker === 'foreground' && (
                      <div className="mt-1.5">
                        <HexColorPicker color={foregroundColor} onChange={handleForegroundColorChange} className="!w-full" />
                      </div>
                    )}
                  </div>
                )}

                {/* Border Color */}
                <div className="mb-2">
                  <label className="text-[9px] text-zinc-500 mb-0.5 block">Border</label>
                  <div 
                    className="w-full h-6 rounded border border-zinc-700 cursor-pointer flex items-center px-1.5 gap-1.5"
                    onClick={() => setActiveColorPicker(activeColorPicker === 'border' ? null : 'border')}
                  >
                    <div className="w-4 h-4 rounded border-2" style={{ borderColor: borderColor, backgroundColor: 'transparent' }} />
                    <span className="text-[10px] text-zinc-400">{borderColor}</span>
                  </div>
                  {activeColorPicker === 'border' && (
                    <div className="mt-1.5">
                      <HexColorPicker color={borderColor} onChange={handleBorderColorChange} className="!w-full" />
                    </div>
                  )}
                </div>

                {/* Border Width */}
                <div>
                  <label className="text-[9px] text-zinc-500 mb-0.5 block">Border Width</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="range"
                      min="0"
                      max="5"
                      step="0.5"
                      value={borderWidth}
                      onChange={(e) => handleBorderWidthChange(parseFloat(e.target.value))}
                      className="flex-1 h-1"
                    />
                    <span className="text-[9px] text-zinc-400 w-6">{borderWidth}px</span>
                  </div>
                </div>
              </div>

              {/* ==================== NODE SETTINGS (Collapsible) ==================== */}
              <div className="pt-1.5 border-t border-zinc-800">
                <button
                  onClick={() => setNodeSettingsOpen(!nodeSettingsOpen)}
                  className="w-full flex items-center justify-between py-1 text-[9px] font-medium text-zinc-500 uppercase tracking-wide hover:text-zinc-300"
                >
                  <span className="flex items-center gap-1">
                    <Settings size={9} /> Node Settings
                  </span>
                  {nodeSettingsOpen ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                </button>
                
                {nodeSettingsOpen && (
                  <div className="space-y-2 pt-1.5">
                    {/* Position */}
                    <div>
                      <div className="flex items-center justify-between mb-0.5">
                        <label className="text-[9px] text-zinc-500 flex items-center gap-0.5">
                          <Move size={8} /> Position
                        </label>
                        <button
                          onClick={() => updateNode({ positionLocked: !(selectedNode.data as AnyNodeData).positionLocked })}
                          className={clsx(
                            "p-0.5 rounded",
                            (selectedNode.data as AnyNodeData).positionLocked ? "text-amber-500 bg-amber-500/10" : "text-zinc-500 hover:text-zinc-400"
                          )}
                          title={(selectedNode.data as AnyNodeData).positionLocked ? "Unlock position" : "Lock position"}
                        >
                          {(selectedNode.data as AnyNodeData).positionLocked ? <Lock size={10} /> : <Unlock size={10} />}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        <div>
                          <label className="text-[8px] text-zinc-600 mb-0.5 block">X</label>
                          <input
                            type="number"
                            value={nodeX}
                            onChange={(e) => {
                              if ((selectedNode.data as AnyNodeData).positionLocked) return;
                              const newX = parseFloat(e.target.value) || 0;
                              setNodeX(Math.round(newX));
                              setNodes(nodes => nodes.map(n => 
                                n.id === selectedNode.id 
                                  ? { ...n, position: { ...n.position, x: newX } }
                                  : n
                              ));
                            }}
                            disabled={(selectedNode.data as AnyNodeData).positionLocked}
                            className="w-full bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-[10px] focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          />
                        </div>
                        <div>
                          <label className="text-[8px] text-zinc-600 mb-0.5 block">Y</label>
                          <input
                            type="number"
                            value={nodeY}
                            onChange={(e) => {
                              if ((selectedNode.data as AnyNodeData).positionLocked) return;
                              const newY = parseFloat(e.target.value) || 0;
                              setNodeY(Math.round(newY));
                              setNodes(nodes => nodes.map(n => 
                                n.id === selectedNode.id 
                                  ? { ...n, position: { ...n.position, y: newY } }
                                  : n
                              ));
                            }}
                            disabled={(selectedNode.data as AnyNodeData).positionLocked}
                            className="w-full bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-[10px] focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Size */}
                    <div>
                      <div className="flex items-center justify-between mb-0.5">
                        <label className="text-[9px] text-zinc-500 flex items-center gap-0.5">
                          <Maximize2 size={8} /> Size
                        </label>
                        <button
                          onClick={() => updateNode({ sizeLocked: !(selectedNode.data as AnyNodeData).sizeLocked })}
                          className={clsx(
                            "p-0.5 rounded",
                            (selectedNode.data as AnyNodeData).sizeLocked ? "text-amber-500 bg-amber-500/10" : "text-zinc-500 hover:text-zinc-400"
                          )}
                          title={(selectedNode.data as AnyNodeData).sizeLocked ? "Unlock size" : "Lock size"}
                        >
                          {(selectedNode.data as AnyNodeData).sizeLocked ? <Lock size={10} /> : <Unlock size={10} />}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        <div>
                          <label className="text-[8px] text-zinc-600 mb-0.5 block">Width</label>
                          <input
                            type="number"
                            value={nodeWidth}
                            onChange={(e) => {
                              if ((selectedNode.data as AnyNodeData).sizeLocked) return;
                              const newWidth = parseFloat(e.target.value) || 200;
                              setNodeWidth(Math.round(newWidth));
                              setNodes(nodes => nodes.map(n => 
                                n.id === selectedNode.id 
                                  ? { ...n, width: newWidth, style: { ...n.style, width: newWidth } }
                                  : n
                              ));
                            }}
                            disabled={(selectedNode.data as AnyNodeData).sizeLocked}
                            className="w-full bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-[10px] focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          />
                        </div>
                        <div>
                          <label className="text-[8px] text-zinc-600 mb-0.5 block">Height</label>
                          <input
                            type="number"
                            value={nodeHeight}
                            onChange={(e) => {
                              if ((selectedNode.data as AnyNodeData).sizeLocked) return;
                              const newHeight = parseFloat(e.target.value) || 100;
                              setNodeHeight(Math.round(newHeight));
                              setNodes(nodes => nodes.map(n => 
                                n.id === selectedNode.id 
                                  ? { ...n, height: newHeight, style: { ...n.style, height: newHeight } }
                                  : n
                              ));
                            }}
                            disabled={(selectedNode.data as AnyNodeData).sizeLocked}
                            className="w-full bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-[10px] focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Text Styling */}
                    <div>
                      <label className="text-[9px] text-zinc-500 mb-0.5 block">Text Style</label>
                      <div className="flex gap-0.5">
                        <button
                          onClick={() => updateNode({ fontWeight: (selectedNode.data as AnyNodeData).fontWeight === 'bold' ? 'normal' : 'bold' })}
                          className={clsx(
                            "flex-1 p-1 rounded text-[10px] font-bold",
                            (selectedNode.data as AnyNodeData).fontWeight === 'bold' ? 'bg-blue-600' : 'bg-zinc-800 hover:bg-zinc-700'
                          )}
                        >
                          B
                        </button>
                        <button
                          onClick={() => updateNode({ fontStyle: (selectedNode.data as AnyNodeData).fontStyle === 'italic' ? 'normal' : 'italic' })}
                          className={clsx(
                            "flex-1 p-1 rounded text-[10px] italic",
                            (selectedNode.data as AnyNodeData).fontStyle === 'italic' ? 'bg-blue-600' : 'bg-zinc-800 hover:bg-zinc-700'
                          )}
                        >
                          I
                        </button>
                      </div>
                    </div>

                    {/* Node ID (read-only) */}
                    <div>
                      <label className="text-[9px] text-zinc-500 mb-0.5 block">Node ID</label>
                      <input
                        type="text"
                        value={selectedNode.id}
                        readOnly
                        className="w-full bg-zinc-800/50 border border-zinc-700 rounded px-1.5 py-0.5 text-[9px] text-zinc-500 cursor-default"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {selectedEdge && (
            <div className="space-y-2">
              {/* Edge Label */}
              <div>
                <label className="flex items-center gap-1 text-[9px] font-medium mb-0.5 text-zinc-500 uppercase tracking-wide">
                  <Type size={9} /> Label
                </label>
                <input
                  type="text"
                  value={edgeLabel}
                  onChange={(e) => handleEdgeLabelChange(e.target.value)}
                  placeholder="Edge label..."
                  className="w-full bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-[11px] focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Line Type */}
              <div>
                <label className="flex items-center gap-1 text-[9px] font-medium mb-0.5 text-zinc-500 uppercase tracking-wide">
                  <Settings size={9} /> Line Type
                </label>
                <div className="grid grid-cols-2 gap-0.5">
                  {['default', 'straight', 'step', 'smoothstep'].map((type) => (
                    <button 
                      key={type}
                      onClick={() => updateEdge({ type })}
                      className={clsx(
                        "p-1 rounded text-[10px] capitalize",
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
                <label className="flex items-center gap-1 text-[9px] font-medium mb-0.5 text-zinc-500 uppercase tracking-wide">
                  <Palette size={9} /> Stroke
                </label>
                <div 
                  className="w-full h-6 rounded border border-zinc-700 cursor-pointer flex items-center px-1.5 gap-1.5"
                  onClick={() => setActiveColorPicker(activeColorPicker === 'stroke' ? null : 'stroke')}
                >
                  <div className="w-4 h-4 rounded" style={{ backgroundColor: strokeColor }} />
                  <span className="text-[10px] text-zinc-400">{strokeColor}</span>
                </div>
                {activeColorPicker === 'stroke' && (
                  <div className="mt-1.5">
                    <HexColorPicker color={strokeColor} onChange={handleStrokeColorChange} className="!w-full" />
                  </div>
                )}
              </div>

              {/* Stroke Width */}
              <div>
                <label className="flex items-center gap-1 text-[9px] font-medium mb-0.5 text-zinc-500 uppercase tracking-wide">
                  <Layers size={9} /> Width
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    min="1"
                    max="8"
                    step="0.5"
                    value={strokeWidth}
                    onChange={(e) => handleStrokeWidthChange(parseFloat(e.target.value))}
                    className="flex-1 h-1"
                  />
                  <span className="text-[9px] text-zinc-400 w-6">{strokeWidth}px</span>
                </div>
              </div>

              {/* Style Options */}
              <div className="space-y-1">
                <label className="flex items-center gap-1.5 cursor-pointer py-0.5 px-1.5 rounded hover:bg-zinc-800 -mx-1.5">
                  <input 
                    type="checkbox" 
                    checked={selectedEdge.animated || false}
                    onChange={(e) => updateEdge({ animated: e.target.checked })}
                    className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500 h-2.5 w-2.5"
                  />
                  <Activity size={10} />
                  <span className="text-[10px]">Animated</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer py-0.5 px-1.5 rounded hover:bg-zinc-800 -mx-1.5">
                  <input 
                    type="checkbox" 
                    checked={!!selectedEdge.style?.strokeDasharray}
                    onChange={(e) => updateEdgeStyle({ strokeDasharray: e.target.checked ? '5,5' : undefined })}
                    className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500 h-2.5 w-2.5"
                  />
                  <Minus size={10} />
                  <span className="text-[10px]">Dashed</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer py-0.5 px-1.5 rounded hover:bg-zinc-800 -mx-1.5">
                  <input 
                    type="checkbox" 
                    checked={!!selectedEdge.markerEnd}
                    onChange={(e) => updateEdge({ markerEnd: e.target.checked ? { type: 'arrowclosed' } : undefined })}
                    className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500 h-2.5 w-2.5"
                  />
                  <ArrowRight size={10} />
                  <span className="text-[10px]">Arrow End</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer py-0.5 px-1.5 rounded hover:bg-zinc-800 -mx-1.5">
                  <input 
                    type="checkbox" 
                    checked={!!selectedEdge.markerStart}
                    onChange={(e) => updateEdge({ markerStart: e.target.checked ? { type: 'arrowclosed' } : undefined })}
                    className="rounded bg-zinc-700 border-zinc-600 text-blue-600 focus:ring-blue-500 h-2.5 w-2.5"
                  />
                  <ArrowRight size={10} className="rotate-180" />
                  <span className="text-[10px]">Arrow Start</span>
                </label>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
