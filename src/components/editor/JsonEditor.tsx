import { useEffect, useRef, useCallback } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language';
import { json } from '@codemirror/lang-json';

interface JsonEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  rows?: number;
  hasError?: boolean;
}

export function JsonEditor({
  value,
  onChange,
  placeholder = '{}',
  className = '',
  rows = 12,
  hasError = false,
}: JsonEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const isInternalChange = useRef(false);

  const updateListener = useCallback(() => {
    return EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        isInternalChange.current = true;
        onChange(update.state.doc.toString());
        isInternalChange.current = false;
      }
    });
  }, [onChange]);

  useEffect(() => {
    if (!editorRef.current) return;

    // Calculate height based on rows (approximately 14px per row for 9px font)
    const lineHeight = 14;
    const height = rows * lineHeight;

    const state = EditorState.create({
      doc: value,
      extensions: [
        json(),
        EditorView.lineWrapping,
        history(),
        syntaxHighlighting(defaultHighlightStyle),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        updateListener(),
        EditorView.theme({
          '&': {
            height: `${height}px`,
            fontSize: '9px',
            backgroundColor: 'rgb(39 39 42)', // bg-zinc-800
            borderRadius: '4px',
          },
          '&.cm-focused': {
            outline: 'none',
          },
          '.cm-scroller': {
            fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
            overflow: 'auto',
          },
          '.cm-content': {
            padding: '6px 8px',
            caretColor: '#fff',
          },
          '.cm-line': {
            padding: '0',
          },
          '.cm-cursor': {
            borderLeftColor: '#fff',
          },
          '.cm-selectionBackground': {
            backgroundColor: 'rgba(59, 130, 246, 0.3) !important',
          },
          '&.cm-focused .cm-selectionBackground': {
            backgroundColor: 'rgba(59, 130, 246, 0.4) !important',
          },
          // JSON syntax colors
          '.cm-propertyName': {
            color: '#93c5fd', // blue-300
          },
          '.cm-string': {
            color: '#86efac', // green-300
          },
          '.cm-number': {
            color: '#fcd34d', // amber-300
          },
          '.cm-bool': {
            color: '#c4b5fd', // violet-300
          },
          '.cm-null': {
            color: '#9ca3af', // gray-400
          },
          '.cm-punctuation': {
            color: '#a1a1aa', // zinc-400
          },
        }),
        // Placeholder extension
        EditorView.contentAttributes.of({ 'aria-placeholder': placeholder }),
      ],
    });

    const view = new EditorView({
      state,
      parent: editorRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  // Sync external value changes
  useEffect(() => {
    const view = viewRef.current;
    if (!view || isInternalChange.current) return;

    const currentValue = view.state.doc.toString();
    if (currentValue !== value) {
      view.dispatch({
        changes: {
          from: 0,
          to: currentValue.length,
          insert: value,
        },
      });
    }
  }, [value]);

  return (
    <div
      ref={editorRef}
      className={`w-full border rounded overflow-hidden ${
        hasError ? 'border-red-500' : 'border-zinc-700 focus-within:border-blue-500'
      } ${className}`}
    />
  );
}
