// Node component exports
export { CardNode } from './CardNode';
export { NoteNode } from './NoteNode';
export { ImageNode } from './ImageNode';
export { LinkNode } from './LinkNode';
export { GroupNode } from './GroupNode';
export { MapNode } from './MapNode';
export { TimestampNode } from './TimestampNode';
export { RouterNode } from './RouterNode';
export { SnapshotNode } from './SnapshotNode';
export { LinkListNode } from './LinkListNode';
export { CodeSnippetNode } from './CodeSnippetNode';
export { ActionNode } from './ActionNode';
export { PersonNode } from './PersonNode';
export { OrganizationNode } from './OrganizationNode';
export { DomainNode } from './DomainNode';
export { HashNode } from './HashNode';
export { CredentialNode } from './CredentialNode';
export { SocialPostNode } from './SocialPostNode';

// Node types registry for React Flow
import { CardNode } from './CardNode';
import { NoteNode } from './NoteNode';
import { ImageNode } from './ImageNode';
import { LinkNode } from './LinkNode';
import { GroupNode } from './GroupNode';
import { MapNode } from './MapNode';
import { TimestampNode } from './TimestampNode';
import { RouterNode } from './RouterNode';
import { SnapshotNode } from './SnapshotNode';
import { LinkListNode } from './LinkListNode';
import { CodeSnippetNode } from './CodeSnippetNode';
import { ActionNode } from './ActionNode';
import { PersonNode } from './PersonNode';
import { OrganizationNode } from './OrganizationNode';
import { DomainNode } from './DomainNode';
import { HashNode } from './HashNode';
import { CredentialNode } from './CredentialNode';
import { SocialPostNode } from './SocialPostNode';

export const nodeTypes = {
  card: CardNode,       // Legacy type for backward compatibility
  note: NoteNode,
  image: ImageNode,
  link: LinkNode,
  group: GroupNode,
  map: MapNode,
  timestamp: TimestampNode,
  router: RouterNode,
  snapshot: SnapshotNode,
  linklist: LinkListNode,
  code: CodeSnippetNode,
  action: ActionNode,
  person: PersonNode,
  organization: OrganizationNode,
  domain: DomainNode,
  hash: HashNode,
  credential: CredentialNode,
  socialpost: SocialPostNode,
};
