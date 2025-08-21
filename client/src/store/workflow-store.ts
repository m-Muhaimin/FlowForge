import { create } from 'zustand';
import { WorkflowBlock, Connection, ExecutionResult } from '@/types/workflow';

interface WorkflowState {
  // UI State
  sidebarCollapsed: boolean;
  selectedBlock: WorkflowBlock | null;
  canvasZoom: number;
  canvasOffset: { x: number; y: number };
  isDragging: boolean;
  currentTool: 'select' | 'pan';
  
  // Workflow State
  workflowId: string | null;
  workflowName: string;
  blocks: WorkflowBlock[];
  connections: Connection[];
  executionResult: ExecutionResult | null;
  isExecuting: boolean;
  
  // API Keys
  apiKeys: {
    openai: string;
    anthropic: string;
  };
  
  // Collaboration
  collaborators: Array<{ id: string; name: string; cursor?: { x: number; y: number } }>;
  isCollaborating: boolean;
  
  // Actions
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSelectedBlock: (block: WorkflowBlock | null) => void;
  setCanvasZoom: (zoom: number) => void;
  setCanvasOffset: (offset: { x: number; y: number }) => void;
  setIsDragging: (dragging: boolean) => void;
  setCurrentTool: (tool: 'select' | 'pan') => void;
  setWorkflowName: (name: string) => void;
  addBlock: (block: WorkflowBlock) => void;
  updateBlock: (id: string, updates: Partial<WorkflowBlock>) => void;
  removeBlock: (id: string) => void;
  addConnection: (connection: Connection) => void;
  removeConnection: (id: string) => void;
  setExecutionResult: (result: ExecutionResult | null) => void;
  setIsExecuting: (executing: boolean) => void;
  resetWorkflow: () => void;
  loadWorkflow: (data: { 
    id: string; 
    name: string; 
    blocks: WorkflowBlock[]; 
    connections: Connection[] 
  }) => void;
  
  // API Key Actions
  setApiKey: (provider: 'openai' | 'anthropic', key: string) => void;
  
  // Collaboration Actions
  setCollaborators: (collaborators: Array<{ id: string; name: string; cursor?: { x: number; y: number } }>) => void;
  setIsCollaborating: (collaborating: boolean) => void;
}

export const useWorkflowStore = create<WorkflowState>()((set, get) => ({
  // Initial UI State
  sidebarCollapsed: false,
  selectedBlock: null,
  canvasZoom: 1,
  canvasOffset: { x: 0, y: 0 },
  isDragging: false,
  currentTool: 'select',
  
  // Initial Workflow State
  workflowId: null,
  workflowName: 'New Workflow',
  blocks: [],
  connections: [],
  executionResult: null,
  isExecuting: false,
  
  // Initial API Keys
  apiKeys: {
    openai: localStorage.getItem('openai_api_key') || '',
    anthropic: localStorage.getItem('anthropic_api_key') || '',
  },
  
  // Initial Collaboration State
  collaborators: [],
  isCollaborating: false,
  
  // UI Actions
  setSidebarCollapsed: (collapsed: boolean) => set({ sidebarCollapsed: collapsed }),
  setSelectedBlock: (block: WorkflowBlock | null) => set({ selectedBlock: block }),
  setCanvasZoom: (zoom: number) => set({ canvasZoom: Math.max(0.1, Math.min(3, zoom)) }),
  setCanvasOffset: (offset: { x: number; y: number }) => set({ canvasOffset: offset }),
  setIsDragging: (dragging: boolean) => set({ isDragging: dragging }),
  setCurrentTool: (tool: 'select' | 'pan') => set({ currentTool: tool }),
  
  // Workflow Actions
  setWorkflowName: (name: string) => set({ workflowName: name }),
  
  addBlock: (block: WorkflowBlock) => set((state) => ({
    blocks: [...state.blocks, block],
    selectedBlock: block,
  })),
  
  updateBlock: (id: string, updates: Partial<WorkflowBlock>) => set((state) => ({
    blocks: state.blocks.map(block => 
      block.id === id ? { ...block, ...updates } : block
    ),
    selectedBlock: state.selectedBlock?.id === id 
      ? { ...state.selectedBlock, ...updates } 
      : state.selectedBlock,
  })),
  
  removeBlock: (id: string) => set((state) => ({
    blocks: state.blocks.filter(block => block.id !== id),
    connections: state.connections.filter(conn => 
      conn.source !== id && conn.target !== id
    ),
    selectedBlock: state.selectedBlock?.id === id ? null : state.selectedBlock,
  })),
  
  addConnection: (connection: Connection) => set((state) => ({
    connections: [...state.connections, connection],
  })),
  
  removeConnection: (id: string) => set((state) => ({
    connections: state.connections.filter(conn => conn.id !== id),
  })),
  
  setExecutionResult: (result: ExecutionResult | null) => set({ executionResult: result }),
  setIsExecuting: (executing: boolean) => set({ isExecuting: executing }),
  
  resetWorkflow: () => set({
    workflowId: null,
    workflowName: 'New Workflow',
    blocks: [],
    connections: [],
    selectedBlock: null,
    executionResult: null,
    isExecuting: false,
  }),
  
  loadWorkflow: (data: { 
    id: string; 
    name: string; 
    blocks: WorkflowBlock[]; 
    connections: Connection[] 
  }) => set({
    workflowId: data.id,
    workflowName: data.name,
    blocks: data.blocks,
    connections: data.connections,
    selectedBlock: null,
    executionResult: null,
    isExecuting: false,
  }),
  
  // API Key Actions
  setApiKey: (provider: 'openai' | 'anthropic', key: string) => set((state) => {
    const newApiKeys = { ...state.apiKeys, [provider]: key };
    localStorage.setItem(`${provider}_api_key`, key);
    return { apiKeys: newApiKeys };
  }),
  
  // Collaboration Actions
  setCollaborators: (collaborators: Array<{ id: string; name: string; cursor?: { x: number; y: number } }>) => 
    set({ collaborators }),
  setIsCollaborating: (collaborating: boolean) => set({ isCollaborating: collaborating }),
}));
