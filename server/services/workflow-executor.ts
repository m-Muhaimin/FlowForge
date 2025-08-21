import { aiService, AIExecutionContext } from './ai-service';
import { BlockConfig, Connection } from '@shared/schema';

export interface ExecutionStep {
  blockId: string;
  blockName: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  startTime?: number;
  endTime?: number;
  input?: any;
  output?: any;
  error?: string;
  tokens?: {
    prompt: number;
    completion: number;
    total: number;
  };
}

export interface WorkflowExecutionResult {
  id: string;
  workflowId: string;
  status: 'running' | 'completed' | 'error';
  startTime: number;
  endTime?: number;
  steps: ExecutionStep[];
  finalOutput?: any;
  totalTokens?: {
    prompt: number;
    completion: number;
    total: number;
  };
}

export interface WorkflowExecutionRequest {
  workflowId: string;
  blocks: BlockConfig[];
  connections: Connection[];
  input?: any;
  apiKeys: {
    openai?: string;
    anthropic?: string;
  };
  variables?: Record<string, any>;
}

export class WorkflowExecutor {
  private executions: Map<string, WorkflowExecutionResult> = new Map();

  async executeWorkflow(request: WorkflowExecutionRequest): Promise<WorkflowExecutionResult> {
    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    
    const execution: WorkflowExecutionResult = {
      id: executionId,
      workflowId: request.workflowId,
      status: 'running',
      startTime: Date.now(),
      steps: [],
      totalTokens: { prompt: 0, completion: 0, total: 0 }
    };

    this.executions.set(executionId, execution);

    try {
      // Build execution graph
      const executionGraph = this.buildExecutionGraph(request.blocks, request.connections);
      
      // Execute blocks in order
      let currentInput = request.input || '';
      const variables = { ...request.variables };

      for (const blockId of executionGraph) {
        const block = request.blocks.find(b => b.id === blockId);
        if (!block) continue;

        const step: ExecutionStep = {
          blockId: block.id,
          blockName: block.data.name,
          status: 'running',
          startTime: Date.now(),
          input: currentInput,
        };

        execution.steps.push(step);
        this.executions.set(executionId, { ...execution });

        try {
          const result = await this.executeBlock(block, currentInput, {
            input: currentInput,
            variables,
            apiKeys: request.apiKeys,
          });

          step.status = result.success ? 'completed' : 'error';
          step.endTime = Date.now();
          step.output = result.output;
          step.error = result.error;
          step.tokens = result.tokens;

          if (result.tokens) {
            execution.totalTokens!.prompt += result.tokens.prompt;
            execution.totalTokens!.completion += result.tokens.completion;
            execution.totalTokens!.total += result.tokens.total;
          }

          if (!result.success) {
            execution.status = 'error';
            execution.endTime = Date.now();
            this.executions.set(executionId, { ...execution });
            return execution;
          }

          currentInput = result.output;
          
          // Update variables if this is a variable-setting block
          if (block.data.config.outputVariable) {
            variables[block.data.config.outputVariable as string] = result.output;
          }

        } catch (error: any) {
          step.status = 'error';
          step.endTime = Date.now();
          step.error = error.message;
          execution.status = 'error';
          execution.endTime = Date.now();
          this.executions.set(executionId, { ...execution });
          return execution;
        }

        this.executions.set(executionId, { ...execution });
      }

      execution.status = 'completed';
      execution.endTime = Date.now();
      execution.finalOutput = currentInput;
      this.executions.set(executionId, { ...execution });

      return execution;

    } catch (error: any) {
      execution.status = 'error';
      execution.endTime = Date.now();
      execution.steps.push({
        blockId: 'system',
        blockName: 'System Error',
        status: 'error',
        error: error.message,
        startTime: Date.now(),
        endTime: Date.now(),
      });
      this.executions.set(executionId, { ...execution });
      return execution;
    }
  }

  private buildExecutionGraph(blocks: BlockConfig[], connections: Connection[]): string[] {
    // Simple topological sort - in a real implementation, this would be more sophisticated
    const graph = new Map<string, string[]>();
    const inDegree = new Map<string, number>();

    // Initialize graph
    blocks.forEach(block => {
      graph.set(block.id, []);
      inDegree.set(block.id, 0);
    });

    // Build adjacency list
    connections.forEach(conn => {
      const sources = graph.get(conn.source) || [];
      sources.push(conn.target);
      graph.set(conn.source, sources);
      inDegree.set(conn.target, (inDegree.get(conn.target) || 0) + 1);
    });

    // Topological sort
    const queue: string[] = [];
    const result: string[] = [];

    // Find nodes with no incoming edges (start nodes)
    inDegree.forEach((degree, nodeId) => {
      if (degree === 0) {
        queue.push(nodeId);
      }
    });

    while (queue.length > 0) {
      const current = queue.shift()!;
      result.push(current);

      const neighbors = graph.get(current) || [];
      neighbors.forEach(neighbor => {
        const newDegree = (inDegree.get(neighbor) || 1) - 1;
        inDegree.set(neighbor, newDegree);
        if (newDegree === 0) {
          queue.push(neighbor);
        }
      });
    }

    return result;
  }

  private async executeBlock(block: BlockConfig, input: any, context: AIExecutionContext): Promise<any> {
    switch (block.type) {
      case 'agent':
        return this.executeAgentBlock(block, context);
      
      case 'function':
        return this.executeFunctionBlock(block, context);
        
      case 'api':
        return this.executeApiBlock(block, context);
        
      case 'condition':
        return this.executeConditionBlock(block, context);
        
      case 'response':
        return this.executeResponseBlock(block, context);
        
      default:
        return {
          success: true,
          output: input // Pass through
        };
    }
  }

  private async executeAgentBlock(block: BlockConfig, context: AIExecutionContext): Promise<any> {
    const config = block.data.config;
    const model = config.model as string;

    if (model?.startsWith('gpt') || model?.startsWith('chatgpt')) {
      return aiService.executeOpenAI(config, context);
    } else if (model?.startsWith('claude')) {
      return aiService.executeAnthropic(config, context);
    } else {
      // Default to OpenAI
      return aiService.executeOpenAI(config, context);
    }
  }

  private async executeFunctionBlock(block: BlockConfig, context: AIExecutionContext): Promise<any> {
    try {
      const config = block.data.config;
      const code = config.code as string;
      const language = config.language as string;

      if (language === 'javascript') {
        // Create a safe execution environment
        const func = new Function('input', 'variables', `
          const console = { log: (...args) => undefined }; // Disable console
          ${code}
        `);
        
        const result = func(context.input, context.variables);
        return {
          success: true,
          output: result
        };
      } else {
        return {
          success: false,
          error: `Language ${language} not supported yet`
        };
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  private async executeApiBlock(block: BlockConfig, context: AIExecutionContext): Promise<any> {
    try {
      const config = block.data.config;
      const url = config.url as string;
      const method = config.method as string || 'GET';
      const headers = typeof config.headers === 'string' 
        ? JSON.parse(config.headers) 
        : config.headers || {};
      
      let body = undefined;
      if (method !== 'GET' && config.body) {
        body = typeof config.body === 'string' ? config.body : JSON.stringify(config.body);
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body,
      });

      const responseData = await response.text();
      let parsedData;
      try {
        parsedData = JSON.parse(responseData);
      } catch {
        parsedData = responseData;
      }

      return {
        success: response.ok,
        output: parsedData,
        error: response.ok ? undefined : `HTTP ${response.status}: ${response.statusText}`
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  private async executeConditionBlock(block: BlockConfig, context: AIExecutionContext): Promise<any> {
    try {
      const config = block.data.config;
      const condition = config.condition as string;
      const trueOutput = config.trueOutput || context.input;
      const falseOutput = config.falseOutput || context.input;

      // Simple condition evaluation - in production, use a safer expression evaluator
      const func = new Function('input', 'variables', `return ${condition}`);
      const result = func(context.input, context.variables);

      return {
        success: true,
        output: result ? trueOutput : falseOutput
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  private async executeResponseBlock(block: BlockConfig, context: AIExecutionContext): Promise<any> {
    const config = block.data.config;
    const template = config.template as string || '{{input}}';
    
    let output = template;
    Object.entries(context.variables).forEach(([key, value]) => {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      output = output.replace(regex, String(value));
    });
    
    output = output.replace(/\{\{input\}\}/g, String(context.input || ''));

    return {
      success: true,
      output
    };
  }

  getExecution(executionId: string): WorkflowExecutionResult | undefined {
    return this.executions.get(executionId);
  }

  getAllExecutions(): WorkflowExecutionResult[] {
    return Array.from(this.executions.values());
  }
}

export const workflowExecutor = new WorkflowExecutor();