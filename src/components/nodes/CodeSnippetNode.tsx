import { useState, useEffect } from 'react';
import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react';
import { Highlight, themes } from 'prism-react-renderer';
import { Code } from 'lucide-react';
import clsx from 'clsx';
import { useInteractionMode } from '../../core/InteractionModeContext';

interface CodeSnippetNodeData {
  nodeType?: 'code';
  title?: string;
  code?: string;
  language?: string;
  description?: string;
  backgroundColor?: string;
  headerColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showHeader?: boolean;
  showLineNumbers?: boolean;
}

type CodeSnippetNodeProps = NodeProps & {
  data: CodeSnippetNodeData;
  selected?: boolean;
};

const LANGUAGES = [
  'plaintext', 'javascript', 'typescript', 'python', 'bash', 'powershell',
  'json', 'yaml', 'xml', 'html', 'css', 'sql', 'regex', 'markdown',
  'java', 'c', 'cpp', 'csharp', 'go', 'rust', 'ruby', 'php', 'swift', 'kotlin'
];

// Map our language names to Prism language names
const LANGUAGE_MAP: Record<string, string> = {
  'plaintext': 'text',
  'bash': 'bash',
  'powershell': 'powershell',
  'javascript': 'javascript',
  'typescript': 'typescript',
  'python': 'python',
  'json': 'json',
  'yaml': 'yaml',
  'xml': 'markup',
  'html': 'markup',
  'css': 'css',
  'sql': 'sql',
  'regex': 'regex',
  'markdown': 'markdown',
  'java': 'java',
  'c': 'c',
  'cpp': 'cpp',
  'csharp': 'csharp',
  'go': 'go',
  'rust': 'rust',
  'ruby': 'ruby',
  'php': 'php',
  'swift': 'swift',
  'kotlin': 'kotlin',
};

export function CodeSnippetNode({ data, selected, id }: CodeSnippetNodeProps) {
  const { setNodes } = useReactFlow();
  const [isEditing, setIsEditing] = useState(false);
  const [localCode, setLocalCode] = useState(data.code || '');
  const { interactionMode } = useInteractionMode();
  const isDragMode = interactionMode === 'drag';

  const showHeader = data.showHeader ?? true;
  const showLineNumbers = data.showLineNumbers ?? true;
  const language = data.language || 'plaintext';

  useEffect(() => {
    setLocalCode(data.code || '');
  }, [data.code]);

  const bgColor = data.backgroundColor || '#0d1117';

  const nodeStyle: React.CSSProperties = {
    borderColor: data.borderColor || '#30363d',
    borderWidth: data.borderWidth ?? 1,
    borderStyle: 'solid',
    backgroundColor: bgColor,
    borderRadius: data.borderRadius ?? 8,
  };

  const updateData = (updates: Partial<CodeSnippetNodeData>) => {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...updates } };
        }
        return n;
      })
    );
  };

  const saveCode = () => {
    updateData({ code: localCode });
    setIsEditing(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(localCode);
  };

  const headerBg = data.headerColor || '#161b22';

  return (
    <>
      <NodeResizer 
        minWidth={250} 
        minHeight={100} 
        isVisible={selected} 
        lineClassName="border-emerald-500" 
        handleClassName="h-3 w-3 bg-emerald-500 border-2 border-white rounded"
      />
      
      <div 
        className={clsx("codesnippet-node", selected && "selected")} 
        style={nodeStyle}
      >
        {showHeader && (
          <div 
            className="node-header flex items-center justify-between px-2 py-1" 
            style={{ backgroundColor: headerBg }}
          >
            <div className="flex items-center gap-2">
              <Code size={12} className="text-emerald-400 flex-shrink-0" />
              <input
                type="text"
                className="text-xs font-medium text-zinc-300 bg-transparent outline-none truncate nodrag w-24"
                value={data.title || ''}
                onChange={(e) => updateData({ title: e.target.value })}
                placeholder="snippet.js"
              />
              <select
                className="text-[10px] bg-zinc-800 text-zinc-400 px-1 py-0.5 rounded border border-zinc-700 outline-none nodrag"
                value={language}
                onChange={(e) => updateData({ language: e.target.value })}
              >
                {LANGUAGES.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-1">
              <button 
                className="text-[10px] text-zinc-500 hover:text-emerald-400 px-1"
                onClick={copyToClipboard}
                title="Copy"
              >
                📋
              </button>
              <button 
                className="text-[10px] text-zinc-500 hover:text-emerald-400 px-1"
                onClick={() => setIsEditing(!isEditing)}
                title={isEditing ? 'Save' : 'Edit'}
              >
                {isEditing ? '✓' : '✎'}
              </button>
            </div>
          </div>
        )}
        
        <div className={clsx("node-content overflow-auto max-h-[300px]", !isDragMode && "nodrag")}>
          {isEditing ? (
            <textarea
              className="w-full h-full min-h-[80px] bg-transparent text-zinc-300 text-xs font-mono p-2 resize-none outline-none"
              value={localCode}
              onChange={(e) => setLocalCode(e.target.value)}
              onBlur={saveCode}
              placeholder="// Enter your code here..."
              autoFocus
            />
          ) : (
            <Highlight
              theme={themes.nightOwl}
              code={localCode || '// No code yet'}
              language={LANGUAGE_MAP[language] || 'text'}
            >
              {({ className, style, tokens, getLineProps, getTokenProps }) => (
                <pre 
                  className={clsx(className, "text-xs font-mono p-2 overflow-x-auto m-0")} 
                  style={{ ...style, backgroundColor: 'transparent' }}
                >
                  {tokens.map((line, i) => (
                    <div key={i} {...getLineProps({ line })} className="flex">
                      {showLineNumbers && (
                        <span className="text-zinc-600 select-none mr-3 w-6 text-right flex-shrink-0">
                          {i + 1}
                        </span>
                      )}
                      <span className="flex-1">
                        {line.map((token, key) => (
                          <span key={key} {...getTokenProps({ token })} />
                        ))}
                      </span>
                    </div>
                  ))}
                </pre>
              )}
            </Highlight>
          )}
        </div>

        {data.description && (
          <div className="px-2 py-1 text-[10px] text-zinc-500 border-t border-zinc-800">
            {data.description}
          </div>
        )}
      </div>

      <Handle id="top" type="source" position={Position.Top} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-emerald-500" />
      <Handle id="bottom" type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-emerald-500" />
      <Handle id="left" type="source" position={Position.Left} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-emerald-500" />
      <Handle id="right" type="source" position={Position.Right} className="!w-3 !h-3 !bg-zinc-600 hover:!bg-emerald-500" />
    </>
  );
}
