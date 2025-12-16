import { useCallback, useState, useEffect, useRef } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  BackgroundVariant,
  OnConnectStart,
  OnConnectEnd,
  useReactFlow,
  ReactFlowProvider,
  ConnectionMode,
  SelectionMode,
  PanOnScrollMode,
  Viewport,
  NodeDimensionChange,
  NodePositionChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { nodeTypes } from './nodes';
import { PropertiesDrawer } from './PropertiesDrawer';
import { Toolbar } from './Toolbar';
import { CommandPalette } from './CommandPalette';
import { v4 as uuidv4 } from 'uuid';
import { useWorkspace } from '../core/WorkspaceContext';
import { NodeType, InteractionMode } from '../core/types';
import { InteractionModeContext } from '../core/InteractionModeContext';

// Default welcome node
const getInitialNodes = (): Node[] => [
  {
    id: '1',
    type: 'note',
    position: { x: 250, y: 250 },
    data: { 
      nodeType: 'note' as NodeType,
      title: 'Welcome',
      content: '# Welcome to MosaicFlow\n\nDouble click to edit this card.\n\nYou can add images, links, and more.',
      backgroundColor: '#1e1e1e',
      borderColor: '#3b82f6',
      showHeader: true,
      viewMode: 'preview',
    },
  },
];

function CanvasContent() {
  const { 
    workspacePath,
    saveWorkspace,
    loadState,
    updateNodeState,
    updateViewportState,
    updateSelectionState,
    openWorkspace,
  } = useWorkspace();

  // For now, use local state - we'll sync with workspace later
  const [nodes, setNodes, onNodesChange] = useNodesState(getInitialNodes());
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  // Persist drawer state in localStorage
  const [drawerOpen, setDrawerOpen] = useState(() => {
    const saved = localStorage.getItem('mosaicflow-drawer-open');
    return saved !== null ? saved === 'true' : true;
  });
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('select');
  const [initialStateLoaded, setInitialStateLoaded] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Save drawer state to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('mosaicflow-drawer-open', String(drawerOpen));
  }, [drawerOpen]);
  
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const connectingNodeId = useRef<string | null>(null);
  const connectingHandleId = useRef<string | null>(null);
  const { screenToFlowPosition, setViewport } = useReactFlow();

  // Configure ReactFlow based on interaction mode
  const getInteractionProps = () => {
    switch (interactionMode) {
      case 'pan':
        // Hand/Pan mode: pan on drag, no node dragging
        return {
          panOnDrag: true,
          selectionOnDrag: false,
          nodesDraggable: false,
          nodesConnectable: false,
          elementsSelectable: false,
          selectionMode: SelectionMode.Partial,
          panOnScroll: true,
          panOnScrollMode: PanOnScrollMode.Free,
        };
      case 'drag':
        // Drag mode: nodes are draggable, pan with scroll
        return {
          panOnDrag: false,
          selectionOnDrag: false,
          nodesDraggable: true,
          nodesConnectable: true,
          elementsSelectable: true,
          selectionMode: SelectionMode.Partial,
          panOnScroll: true,
          panOnScrollMode: PanOnScrollMode.Free,
        };
      case 'select':
      default:
        // Select mode: default behavior, box selection
        return {
          panOnDrag: [1, 2] as [number, number], // middle and right click to pan
          selectionOnDrag: true,
          nodesDraggable: true,
          nodesConnectable: true,
          elementsSelectable: true,
          selectionMode: SelectionMode.Partial,
          panOnScroll: false,
          panOnScrollMode: PanOnScrollMode.Free,
        };
    }
  };

  const interactionProps = getInteractionProps();

  // Load saved state when workspace is opened
  useEffect(() => {
    const loadSavedState = async () => {
      if (!workspacePath || initialStateLoaded) return;
      
      try {
        const savedState = await loadState();
        if (savedState) {
          console.log('Restoring workspace state:', savedState);
          
          // Restore viewport
          if (savedState.viewport) {
            setTimeout(() => {
              setViewport(savedState.viewport, { duration: 0 });
            }, 100); // Small delay to ensure ReactFlow is ready
          }
          
          // Restore node positions and dimensions
          if (savedState.nodes && Object.keys(savedState.nodes).length > 0) {
            setNodes((currentNodes) => 
              currentNodes.map((node) => {
                const savedNodeState = savedState.nodes[node.id];
                if (savedNodeState) {
                  return {
                    ...node,
                    position: savedNodeState.position,
                    width: savedNodeState.width,
                    height: savedNodeState.height,
                    style: {
                      ...node.style,
                      width: savedNodeState.width,
                      height: savedNodeState.height,
                    },
                  };
                }
                return node;
              })
            );
          }
        }
        setInitialStateLoaded(true);
      } catch (error) {
        console.error('Failed to load workspace state:', error);
        setInitialStateLoaded(true);
      }
    };

    loadSavedState();
  }, [workspacePath, loadState, setViewport, setNodes, initialStateLoaded]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + P to toggle properties drawer
      if ((e.metaKey || e.ctrlKey) && e.key === 'p') {
        e.preventDefault();
        setDrawerOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Save node state when nodes change position or dimensions
  const handleNodesChange = useCallback(
    (changes: (NodePositionChange | NodeDimensionChange | any)[]) => {
      // Filter out position changes for locked nodes
      const filteredChanges = changes.filter((change) => {
        if (change.type === 'position') {
          const node = nodes.find((n) => n.id === change.id);
          if (node && (node.data as { positionLocked?: boolean }).positionLocked) {
            return false; // Block position change for locked nodes
          }
        }
        if (change.type === 'dimensions') {
          const node = nodes.find((n) => n.id === change.id);
          if (node && (node.data as { sizeLocked?: boolean }).sizeLocked) {
            return false; // Block resize for locked nodes
          }
        }
        return true;
      });
      
      onNodesChange(filteredChanges);
      
      // Save position/dimension changes to state
      for (const change of filteredChanges) {
        if (change.type === 'position' && change.position && !change.dragging) {
          // Node finished dragging - save position
          updateNodeState(change.id, { 
            position: change.position 
          });
        } else if (change.type === 'dimensions' && change.dimensions) {
          // Node resized - save dimensions
          updateNodeState(change.id, { 
            width: change.dimensions.width,
            height: change.dimensions.height 
          });
        }
      }
    },
    [onNodesChange, updateNodeState, nodes]
  );

  // Save viewport on move end
  const onMoveEnd = useCallback(
    (_event: any, viewport: Viewport) => {
      updateViewportState(viewport);
    },
    [updateViewportState]
  );

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, type: 'default' }, eds)),
    [setEdges],
  );

  const onConnectStart: OnConnectStart = useCallback((_, { nodeId, handleId }) => {
    connectingNodeId.current = nodeId;
    connectingHandleId.current = handleId;
  }, []);

  const onConnectEnd: OnConnectEnd = useCallback(
    (event) => {
      if (!connectingNodeId.current) return;

      const targetIsPane = (event.target as Element).classList.contains('react-flow__pane');

      if (targetIsPane) {
        const id = uuidv4();
        const newNode: Node = {
          id,
          type: 'note',
          position: screenToFlowPosition({
            x: (event as unknown as MouseEvent).clientX,
            y: (event as unknown as MouseEvent).clientY,
          }),
          data: { 
            nodeType: 'note' as NodeType,
            title: 'New Note',
            content: '', 
            backgroundColor: '#1e1e1e',
            borderColor: '#333',
            showHeader: true,
            viewMode: 'edit',
          },
        };

        setNodes((nds) => nds.concat(newNode));
        
        // Determine source handle for connection
        const sourceHandle = connectingHandleId.current || 'bottom';
        // Choose appropriate target handle based on source
        let targetHandle = 'top';
        if (sourceHandle === 'left') targetHandle = 'right';
        else if (sourceHandle === 'right') targetHandle = 'left';
        else if (sourceHandle === 'top') targetHandle = 'bottom';
        
        setEdges((eds) =>
          eds.concat({ 
            id: `e-${connectingNodeId.current}-${id}`, 
            source: connectingNodeId.current!, 
            sourceHandle,
            target: id, 
            targetHandle,
            type: 'default' 
          }),
        );
      }
      
      connectingNodeId.current = null;
      connectingHandleId.current = null;
    },
    [screenToFlowPosition, setNodes, setEdges],
  );

  const onSelectionChange = useCallback(({ nodes: selectedNodes, edges: selectedEdges }: { nodes: Node[], edges: Edge[] }) => {
    if (selectedNodes.length === 1) {
      setSelectedNode(selectedNodes[0]);
      setSelectedEdge(null);
    } else if (selectedEdges.length === 1) {
      setSelectedNode(null);
      setSelectedEdge(selectedEdges[0]);
    } else {
      setSelectedNode(null);
      setSelectedEdge(null);
    }
    
    // Save selection state
    updateSelectionState(
      selectedNodes.map(n => n.id),
      selectedEdges.map(e => e.id)
    );
  }, [updateSelectionState]);

  // Keep selected node in sync - use a ref to prevent infinite loops
  const prevNodesRef = useRef<string>('');
  useEffect(() => {
    if (!selectedNode) return;
    
    const updatedNode = nodes.find(n => n.id === selectedNode.id);
    if (!updatedNode) {
      setSelectedNode(null);
      return;
    }
    
    // Include position and dimensions in the comparison to sync during dragging
    const nodeStr = JSON.stringify({
      data: updatedNode.data,
      position: updatedNode.position,
      width: updatedNode.width,
      height: updatedNode.height,
      measured: updatedNode.measured,
    });
    if (nodeStr !== prevNodesRef.current) {
      prevNodesRef.current = nodeStr;
      setSelectedNode(updatedNode);
    }
  }, [nodes]);

  // Keep selected edge in sync
  const prevEdgesRef = useRef<string>('');
  useEffect(() => {
    if (!selectedEdge) return;
    
    const updatedEdge = edges.find(e => e.id === selectedEdge.id);
    if (!updatedEdge) {
      setSelectedEdge(null);
      return;
    }
    
    // Only update if the edge actually changed
    const edgeStr = JSON.stringify(updatedEdge);
    if (edgeStr !== prevEdgesRef.current) {
      prevEdgesRef.current = edgeStr;
      setSelectedEdge(updatedEdge);
    }
  }, [edges]);

  const addNode = (type: NodeType = 'note') => {
    const id = uuidv4();
    const position = {
      x: Math.random() * 500 + 100,
      y: Math.random() * 500 + 100,
    };
    
    let nodeData: Record<string, unknown> = {
      nodeType: type,
      title: type === 'note' ? 'New Note' : 
             type === 'image' ? 'New Image' :
             type === 'link' ? 'New Link' :
             type === 'group' ? 'New Group' : 'New Node',
      backgroundColor: '#1e1e1e',
      borderColor: '#333',
      showHeader: true,
    };

    if (type === 'note') {
      nodeData = {
        ...nodeData,
        content: '',
        viewMode: 'edit',
      };
    } else if (type === 'image') {
      nodeData = {
        ...nodeData,
        imagePath: '',
        objectFit: 'contain',
      };
    } else if (type === 'link') {
      nodeData = {
        ...nodeData,
        url: '',
      };
    } else if (type === 'group') {
      nodeData = {
        ...nodeData,
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderStyle: 'dashed',
        collapsed: false,
      };
    } else if (type === 'timestamp') {
      nodeData = {
        ...nodeData,
        title: '',
        showHeader: false,
        borderColor: '#f59e0b',
        foregroundColor: '#f59e0b',
        datetime: '',
        format: 'both',
      };
    }

    const newNode: Node = {
      id,
      type: type === 'note' ? 'note' : 
            type === 'image' ? 'image' :
            type === 'link' ? 'link' :
            type === 'group' ? 'group' : 
            type === 'timestamp' ? 'timestamp' : 'card',
      position,
      data: nodeData,
    };
    setNodes((nds) => nds.concat(newNode));
  };

  const saveCanvas = async () => {
    try {
      await saveWorkspace();
      console.log('Workspace saved');
    } catch (err) {
      console.error('Failed to save:', err);
    }
  };

  // Auto-save effect - sync to workspace
  useEffect(() => {
    if (workspacePath) {
      const timer = setTimeout(() => {
        saveWorkspace().catch(console.error);
      }, 1000); // Debounce 1s
      return () => clearTimeout(timer);
    }
  }, [nodes, edges, workspacePath, saveWorkspace]);

  // No loadCanvas needed - workspace is loaded via context

  const { zoomIn, zoomOut, fitView, deleteElements } = useReactFlow();

  const deleteSelected = useCallback(() => {
    if (selectedNode) {
      deleteElements({ nodes: [selectedNode] });
      setSelectedNode(null);
    }
    if (selectedEdge) {
      deleteElements({ edges: [selectedEdge] });
      setSelectedEdge(null);
    }
  }, [selectedNode, selectedEdge, deleteElements]);

  const duplicateSelected = useCallback(() => {
    if (selectedNode) {
      const id = uuidv4();
      const newNode: Node = {
        id,
        type: selectedNode.type,
        position: {
          x: selectedNode.position.x + 50,
          y: selectedNode.position.y + 50,
        },
        data: { ...selectedNode.data },
      };
      setNodes((nds) => nds.concat(newNode));
    }
  }, [selectedNode, setNodes]);

  // Tidy up / Auto-layout nodes in a grid
  const tidyUpNodes = useCallback(() => {
    const GRID_GAP = 40;
    const NODE_WIDTH = 250;
    const NODE_HEIGHT = 150;
    
    // Calculate grid dimensions based on number of nodes
    const nodeCount = nodes.length;
    const cols = Math.ceil(Math.sqrt(nodeCount));
    
    // Find the center of all nodes to preserve general position
    const centerX = nodes.reduce((sum, n) => sum + n.position.x, 0) / nodeCount;
    const centerY = nodes.reduce((sum, n) => sum + n.position.y, 0) / nodeCount;
    
    // Calculate starting position (top-left of grid)
    const gridWidth = cols * (NODE_WIDTH + GRID_GAP) - GRID_GAP;
    const startX = centerX - gridWidth / 2;
    const startY = centerY - (Math.ceil(nodeCount / cols) * (NODE_HEIGHT + GRID_GAP)) / 2;
    
    setNodes((nds) => 
      nds.map((node, index) => {
        // Skip if position is locked
        if ((node.data as { positionLocked?: boolean }).positionLocked) {
          return node;
        }
        
        const col = index % cols;
        const row = Math.floor(index / cols);
        
        return {
          ...node,
          position: {
            x: startX + col * (NODE_WIDTH + GRID_GAP),
            y: startY + row * (NODE_HEIGHT + GRID_GAP),
          },
        };
      })
    );
  }, [nodes, setNodes]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelected();
      } else if (e.key === 'n' || e.key === 'N') {
        addNode();
      } else if (e.key === 'f' || e.key === 'F') {
        fitView();
      } else if (e.key === 'd' && e.ctrlKey) {
        e.preventDefault();
        duplicateSelected();
      } else if (e.key === 's' && e.ctrlKey) {
        e.preventDefault();
        saveCanvas();
      } else if (e.key === 'i' || e.key === 'I') {
        addNode('image');
      } else if (e.key === 'l' || e.key === 'L') {
        addNode('link');
      } else if (e.key === 'g' || e.key === 'G') {
        addNode('group');
      } else if (e.key === '=' || e.key === '+') {
        zoomIn();
      } else if (e.key === '-') {
        zoomOut();
      } else if (e.key === 'v' || e.key === 'V') {
        setInteractionMode('select');
      } else if (e.key === 'h' || e.key === 'H') {
        setInteractionMode('pan');
      } else if (e.key === 'm' || e.key === 'M') {
        setInteractionMode('drag');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleteSelected, duplicateSelected, fitView, zoomIn, zoomOut, addNode]);

  // Cursor style based on interaction mode
  const getCursorClass = () => {
    switch (interactionMode) {
      case 'pan': return 'cursor-grab active:cursor-grabbing';
      case 'drag': return 'cursor-move drag-mode';
      case 'select': 
      default: return 'cursor-default';
    }
  };

  return (
    <InteractionModeContext.Provider value={{ interactionMode }}>
      <div ref={canvasContainerRef} className={`w-screen h-screen bg-zinc-950 relative ${getCursorClass()}`}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onConnectStart={onConnectStart}
          onConnectEnd={onConnectEnd}
          onSelectionChange={onSelectionChange}
          onMoveEnd={onMoveEnd}
          onNodeDoubleClick={(_, node) => {
            setSelectedNode(node);
            if (!drawerOpen) setDrawerOpen(true);
          }}
          nodeTypes={nodeTypes}
          fitView={!initialStateLoaded}
          colorMode="dark"
          minZoom={0.01}
          maxZoom={10}
          connectionMode={ConnectionMode.Loose}
          deleteKeyCode={null}
          {...interactionProps}
      >
        <Controls className="bg-zinc-800 border-zinc-700 fill-zinc-400" />
        <MiniMap 
          className="bg-zinc-900 border-zinc-800" 
          nodeColor="#3b82f6" 
          maskColor="rgba(0,0,0,0.6)" 
          style={{ right: drawerOpen ? 288 : 16 }} 
        />
        <Background gap={20} size={1} color="#333" variant={BackgroundVariant.Dots} />
      </ReactFlow>
      
      <Toolbar
        currentPath={workspacePath}
        onAddNode={addNode}
        onSave={saveCanvas}
        onDeleteSelected={deleteSelected}
        onDuplicate={duplicateSelected}
        onFitView={fitView}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onTidyUp={tidyUpNodes}
        hasSelection={!!selectedNode || !!selectedEdge}
        interactionMode={interactionMode}
        onInteractionModeChange={setInteractionMode}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
      />
      
      <PropertiesDrawer 
        selectedNode={selectedNode} 
        selectedEdge={selectedEdge}
        isOpen={drawerOpen}
        onToggle={() => setDrawerOpen(!drawerOpen)}
      />

      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        onAddNode={addNode}
        onSave={saveCanvas}
        onOpenWorkspace={openWorkspace}
        onDeleteSelected={deleteSelected}
        onDuplicate={duplicateSelected}
        onFitView={fitView}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onTidyUp={tidyUpNodes}
        onInteractionModeChange={setInteractionMode}
        hasSelection={!!selectedNode || !!selectedEdge}
        interactionMode={interactionMode}
      />
      </div>
    </InteractionModeContext.Provider>
  );
}

export function Canvas() {
  return (
    <ReactFlowProvider>
      <CanvasContent />
    </ReactFlowProvider>
  );
}
