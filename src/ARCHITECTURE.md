# MosaicFlow Source Architecture

This document explains the codebase organization for contributors and maintainers.

## 📁 Folder Structure

```
src/
├── components/        # React components
│   ├── editor/       # Rich markdown editor (CodeMirror-based)
│   ├── nodes/        # ReactFlow node components
│   ├── toolbar/      # Toolbar sub-components
│   └── ui/           # Reusable UI primitives
├── config/           # Application configuration
├── core/             # Core business logic
├── hooks/            # Custom React hooks
├── lib/              # Utility functions
├── services/         # External service integrations
└── assets/           # Static assets
```

## 🧩 Module Overview

### `/components`
React components organized by feature and reusability.

| Folder | Purpose |
|--------|---------|
| `editor/` | Rich markdown editing with live preview |
| `nodes/` | All 18 node types for the canvas |
| `toolbar/` | Modular toolbar buttons and menus |
| `ui/` | Shadcn-style primitives (Button, Input, etc.) |

**Main Components:**
- `Canvas.tsx` - ReactFlow canvas wrapper
- `Toolbar.tsx` - Main toolbar (uses toolbar subcomponents)
- `PropertiesPanel.tsx` - Node properties sidebar
- `CommandPalette.tsx` - Keyboard command palette (⌘K)
- `WelcomeDialog.tsx` - Initial workspace dialog

### `/config`
Centralized configuration - single source of truth for constants.

| File | Purpose |
|------|---------|
| `nodeTypes.ts` | Node type definitions and categories |
| `shortcuts.ts` | Keyboard shortcut configuration |
| `constants.ts` | App-wide constants (colors, sizes, keys) |

**Key Exports:**
```typescript
import { NODE_TYPE_CONFIGS, getNodeTypeConfig } from '@/config';
import { KEYBOARD_SHORTCUTS, matchesShortcut } from '@/config';
import { STORAGE_KEYS, NODE_COLORS, CANVAS_CONFIG } from '@/config';
```

### `/core`
Business logic and state management.

| File | Purpose |
|------|---------|
| `types.ts` | TypeScript types for nodes, workspace |
| `WorkspaceManager.ts` | Workspace persistence and loading |
| `WorkspaceContext.tsx` | React context for workspace state |
| `exportUtils.ts` | Canvas/workspace export functions |

### `/hooks`
Reusable React hooks following React conventions.

| Hook | Purpose |
|------|---------|
| `useLocalStorage` | Persist state to localStorage |
| `useDebounce` | Debounce values and callbacks |
| `useKeyboardShortcuts` | Handle keyboard shortcuts |

**Usage:**
```typescript
import { useLocalStorage, useDebounce } from '@/hooks';

const [value, setValue] = useLocalStorage('key', defaultValue);
const debouncedSearch = useDebounce(searchTerm, 300);
```

### `/services`
External integrations and I/O operations.

| File | Purpose |
|------|---------|
| `storage.ts` | localStorage operations |
| `fileService.ts` | Tauri file system operations |
| `exportService.ts` | Export utilities and helpers |
| `rustCommands.ts` | High-performance Rust command bindings |

### `/lib`
Pure utility functions with no side effects.

| File | Purpose |
|------|---------|
| `utils.ts` | Tailwind class merging (cn function) |

---

## ⚡ Rust Commands (High Performance)

The app uses Rust through Tauri for performance-critical operations.

### Available Commands

| Command | Purpose | Performance Benefit |
|---------|---------|---------------------|
| `export_workspace_zip` | ZIP workspace export | Native compression, ~10x faster |
| `hash_file` | MD5 + SHA256 hashing | Native crypto, streaming |
| `hash_string` | String hashing | Instant computation |
| `hash_files_batch` | Batch file hashing | Parallel processing |
| `create_workspace` | Create workspace folder | Native FS operations |
| `load_workspace` | Load workspace JSON | Native JSON parsing |
| `save_workspace` | Save workspace JSON | Native JSON serialization |
| `list_directory` | List directory contents | Native FS enumeration |
| `copy_file_fast` | Fast file copy | Native memory-mapped I/O |
| `read_file_base64` | Read as base64 | Efficient encoding |
| `search_in_files` | Grep-like search | Native string matching |
| `get_workspace_stats` | Workspace statistics | Fast file counting |

### Usage in TypeScript

```typescript
import { 
  exportWorkspaceZip, 
  hashFile, 
  hashString,
  isRustAvailable 
} from '@/services/rustCommands';

// Check if Rust is available (running in Tauri)
if (isRustAvailable()) {
  // Use high-performance Rust commands
  const result = await exportWorkspaceZip(workspacePath, outputPath);
  const hashes = await hashFile('/path/to/file');
  console.log(hashes.md5, hashes.sha256);
}
```

### Adding New Rust Commands

1. **Add command in** `src-tauri/src/commands.rs`:
```rust
#[tauri::command]
pub fn my_command(arg: String) -> Result<String, String> {
    // Implementation
    Ok("result".to_string())
}
```

2. **Register in** `src-tauri/src/lib.rs`:
```rust
.invoke_handler(tauri::generate_handler![
    my_command,  // Add here
])
```

3. **Add TypeScript binding** in `src/services/rustCommands.ts`:
```typescript
export async function myCommand(arg: string): Promise<string> {
  return invoke<string>('my_command', { arg });
}
```

---

## 🎨 Node Types

Nodes are organized by category in `config/nodeTypes.ts`:

### Basic Nodes
| Type | Icon | Description |
|------|------|-------------|
| `note` | FileText | Markdown notes with rich editing |
| `image` | Image | Image display |
| `link` | Link | Web links with previews |
| `group` | FolderPlus | Group container |

### OSINT Nodes
| Type | Icon | Description |
|------|------|-------------|
| `person` | User | Person entity |
| `organization` | Building2 | Organization entity |
| `domain` | Globe | Domain/website |
| `hash` | Hash | Hash values |
| `credential` | Key | Credentials |
| `socialpost` | MessageSquare | Social media posts |
| `linklist` | List | URL lists |

### Advanced Nodes
| Type | Icon | Description |
|------|------|-------------|
| `map` | MapPin | Geographic coordinates |
| `timestamp` | Clock | Date/time information |
| `router` | Router | Network router info |
| `snapshot` | Camera | Screenshot/snapshot |
| `code` | Code | Code snippets |
| `action` | Play | Action/task items |

---

## 🔧 Adding New Features

### Adding a New Node Type

1. **Create component** in `components/nodes/YourNode.tsx`:
```typescript
export function YourNode({ data, selected }: NodeProps) {
  return (
    <BaseNode selected={selected}>
      {/* Node content */}
    </BaseNode>
  );
}
```

2. **Register in** `components/nodes/index.ts`:
```typescript
export { YourNode } from './YourNode';
// Add to nodeTypes object
```

3. **Add config** in `config/nodeTypes.ts`:
```typescript
{
  type: 'yourtype',
  label: 'Your Type',
  icon: YourIcon,
  category: 'basic',
  description: 'Description',
}
```

### Adding a New Hook

1. Create in `hooks/useYourHook.ts`
2. Export from `hooks/index.ts`
3. Document usage in this file

### Adding a New Keyboard Shortcut

1. Add to `config/shortcuts.ts`:
```typescript
{
  key: 'y',
  ctrl: true,
  action: 'your-action',
  description: 'Your Action',
}
```

2. Handle in `hooks/useKeyboardShortcuts.ts`

---

## 📝 Code Style Guidelines

1. **File naming**: PascalCase for components, camelCase for utilities
2. **Exports**: Use named exports, aggregate in index.ts
3. **Types**: Define in relevant module or `core/types.ts`
4. **Comments**: JSDoc for public APIs
5. **Imports**: Use path aliases (@/config, @/hooks, etc.)

---

## 🚀 Quick Start for Contributors

1. **Understand the flow:**
   - `App.tsx` → `Canvas` + `Toolbar` + `PropertiesPanel`
   - `Canvas` uses ReactFlow with custom node types
   - `WorkspaceContext` manages state

2. **Find what you need:**
   - UI change? → `components/`
   - New node? → `components/nodes/` + `config/nodeTypes.ts`
   - Keyboard shortcut? → `config/shortcuts.ts`
   - Persistence? → `core/WorkspaceManager.ts`

3. **Test your changes:**
   ```bash
   pnpm dev          # Development server
   pnpm tauri dev    # Full Tauri app
   ```

---

## 📦 Dependencies

| Package | Purpose |
|---------|---------|
| `@xyflow/react` | Canvas/node management |
| `@codemirror/*` | Rich text editing |
| `@tauri-apps/*` | Desktop app integration |
| `lucide-react` | Icons |
| `tailwindcss` | Styling |
| `clsx` | Class name utilities |

---

*Last updated: Generated by MosaicFlow modularization*
