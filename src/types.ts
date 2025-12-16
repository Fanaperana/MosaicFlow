import { Node } from '@xyflow/react';

export type NodeData = {
  label?: string;
  title?: string;
  content: string;
  color?: string;
  borderColor?: string;
  borderWidth?: number;
  showHeader?: boolean;
  viewMode?: 'markdown' | 'preview';
};

export type CustomNode = Node<NodeData, 'card'>;
