export interface BlockPosition {
  x: number;
  y: number;
}

export interface BlockData {
  name: string;
  config: Record<string, unknown>;
}

export interface WorkflowBlock {
  id: string;
  type: 'agent' | 'function' | 'api' | 'condition' | 'router' | 'evaluator' | 'response' | 'webhook';
  position: BlockPosition;
  data: BlockData;
}

export interface Connection {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface ExecutionResult {
  workflowId: string;
  status: 'running' | 'completed' | 'error';
  executionTime?: number;
  results?: {
    blocksExecuted: number;
    output: string;
    steps: Array<{
      blockId: string;
      blockName: string;
      status: string;
      executionTime: number;
      output: string;
    }>;
  };
}

export interface BlockTemplate {
  type: string;
  category: 'processing' | 'logic' | 'output';
  name: string;
  description: string;
  icon: string;
  color: string;
  defaultConfig: Record<string, unknown>;
}
