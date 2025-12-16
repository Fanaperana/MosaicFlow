import { useEffect, useRef, useCallback } from 'react';
import { EditorState } from '@codemirror/state';
import { 
  EditorView, 
  drawSelection, 
  highlightActiveLine,
  keymap,
} from '@codemirror/view';
import { 
  defaultKeymap, 
  history, 
  historyKeymap, 
  indentWithTab 
} from '@codemirror/commands';
import { 
  defaultHighlightStyle, 
  syntaxHighlighting, 
  indentOnInput 
} from '@codemirror/language';
import { languages } from '@codemirror/language-data';
import { Table } from '@lezer/markdown';

import { richMarkdownPlugin } from './richMarkdownPlugin';
import markdocConfig from './markdocConfig';
import './richEditor.css';

interface RichMarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}

export function RichMarkdownEditor({ 
  value, 
  onChange, 
  placeholder = 'Write markdown here...',
  className = '',
  autoFocus = false,
}: RichMarkdownEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const isInternalChange = useRef(false);

  // Handle external value changes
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

    const state = EditorState.create({
      doc: value,
      extensions: [
        richMarkdownPlugin({
          markdoc: markdocConfig,
          codeLanguages: languages,
          extensions: [Table]
        }),
        EditorView.lineWrapping,
        history(),
        drawSelection(),
        highlightActiveLine(),
        indentOnInput(),
        syntaxHighlighting(defaultHighlightStyle),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
        updateListener(),
        EditorView.theme({
          '&': {
            height: '100%',
            fontSize: '14px',
          },
          '.cm-content': {
            fontFamily: 'inherit',
            padding: '8px 0',
            caretColor: '#fff',
          },
          '.cm-line': {
            padding: '0 4px',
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
          '.cm-activeLine': {
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
          },
          '.cm-gutters': {
            display: 'none',
          },
          '.cm-scroller': {
            overflow: 'auto',
            fontFamily: 'inherit',
          },
        }),
        placeholder ? EditorView.contentAttributes.of({ 'data-placeholder': placeholder }) : [],
      ],
    });

    const view = new EditorView({
      state,
      parent: editorRef.current,
    });

    viewRef.current = view;

    if (autoFocus) {
      view.focus();
    }

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []); // Only run once on mount

  // Sync external value changes
  useEffect(() => {
    if (viewRef.current && !isInternalChange.current) {
      const currentValue = viewRef.current.state.doc.toString();
      if (currentValue !== value) {
        viewRef.current.dispatch({
          changes: {
            from: 0,
            to: currentValue.length,
            insert: value,
          },
        });
      }
    }
  }, [value]);

  return (
    <div 
      ref={editorRef} 
      className={`rich-markdown-editor ${className}`}
    />
  );
}
