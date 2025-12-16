/**
 * Node Type Configuration
 * 
 * This file defines all available node types in MosaicFlow.
 * To add a new node type:
 * 1. Add it to the NodeType union in core/types.ts
 * 2. Add the configuration here
 * 3. Create the node component in components/nodes/
 * 4. Register it in components/nodes/index.ts
 */

import {
  FileText,
  Image,
  Link,
  FolderPlus,
  MapPin,
  Clock,
  Router,
  Camera,
  List,
  Code,
  Play,
  User,
  Building2,
  Globe,
  Hash,
  Key,
  MessageSquare,
  LucideIcon,
} from 'lucide-react';
import { NodeType } from '../core/types';

export interface NodeTypeConfig {
  type: NodeType;
  label: string;
  icon: LucideIcon;
  shortcut?: string;
  category: 'basic' | 'osint' | 'advanced';
  description?: string;
}

/**
 * Node type configurations organized by category
 */
export const NODE_TYPE_CONFIGS: NodeTypeConfig[] = [
  // Basic nodes
  {
    type: 'note',
    label: 'Note',
    icon: FileText,
    shortcut: 'N',
    category: 'basic',
    description: 'Rich markdown note with WYSIWYG editing',
  },
  {
    type: 'image',
    label: 'Image',
    icon: Image,
    shortcut: 'I',
    category: 'basic',
    description: 'Image with caption and fit modes',
  },
  {
    type: 'link',
    label: 'Link',
    icon: Link,
    shortcut: 'L',
    category: 'basic',
    description: 'URL with preview and metadata',
  },
  {
    type: 'group',
    label: 'Group',
    icon: FolderPlus,
    shortcut: 'G',
    category: 'basic',
    description: 'Group to organize other nodes',
  },
  {
    type: 'map',
    label: 'Map',
    icon: MapPin,
    category: 'basic',
    description: 'Geographic location marker',
  },
  {
    type: 'timestamp',
    label: 'Timestamp',
    icon: Clock,
    category: 'basic',
    description: 'Date and time marker',
  },
  {
    type: 'code',
    label: 'Code Snippet',
    icon: Code,
    category: 'basic',
    description: 'Syntax-highlighted code block',
  },
  {
    type: 'linklist',
    label: 'Link List',
    icon: List,
    category: 'basic',
    description: 'Collection of related links',
  },

  // OSINT nodes
  {
    type: 'person',
    label: 'Person',
    icon: User,
    category: 'osint',
    description: 'Person profile with details',
  },
  {
    type: 'organization',
    label: 'Organization',
    icon: Building2,
    category: 'osint',
    description: 'Company or organization profile',
  },
  {
    type: 'domain',
    label: 'Domain',
    icon: Globe,
    category: 'osint',
    description: 'Domain name with WHOIS data',
  },
  {
    type: 'hash',
    label: 'Hash',
    icon: Hash,
    category: 'osint',
    description: 'File or data hash',
  },
  {
    type: 'credential',
    label: 'Credential',
    icon: Key,
    category: 'osint',
    description: 'Username/password pair',
  },
  {
    type: 'socialpost',
    label: 'Social Post',
    icon: MessageSquare,
    category: 'osint',
    description: 'Social media post',
  },

  // Advanced nodes
  {
    type: 'router',
    label: 'Router',
    icon: Router,
    category: 'advanced',
    description: 'Conditional routing node',
  },
  {
    type: 'snapshot',
    label: 'Snapshot',
    icon: Camera,
    category: 'advanced',
    description: 'Web page screenshot',
  },
  {
    type: 'action',
    label: 'Action',
    icon: Play,
    category: 'advanced',
    description: 'Executable action node',
  },
];

/**
 * Get node configs by category
 */
export function getNodeTypesByCategory(category: NodeTypeConfig['category']): NodeTypeConfig[] {
  return NODE_TYPE_CONFIGS.filter(config => config.category === category);
}

/**
 * Get a single node config by type
 */
export function getNodeTypeConfig(type: NodeType): NodeTypeConfig | undefined {
  return NODE_TYPE_CONFIGS.find(config => config.type === type);
}

/**
 * Category labels for display
 */
export const CATEGORY_LABELS: Record<NodeTypeConfig['category'], string> = {
  basic: 'Basic',
  osint: 'OSINT',
  advanced: 'Advanced',
};
