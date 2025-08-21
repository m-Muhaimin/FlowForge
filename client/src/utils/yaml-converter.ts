import yaml from 'js-yaml';
import { WorkflowBlock, Connection } from '@/types/workflow';

export interface WorkflowYAML {
  name: string;
  description?: string;
  version: string;
  metadata?: {
    createdAt?: string;
    author?: string;
    tags?: string[];
  };
  blocks: Array<{
    id: string;
    type: string;
    name: string;
    position: {
      x: number;
      y: number;
    };
    config: Record<string, any>;
  }>;
  connections: Array<{
    id: string;
    from: string;
    to: string;
    fromHandle?: string;
    toHandle?: string;
  }>;
}

export function workflowToYAML(
  name: string,
  blocks: WorkflowBlock[],
  connections: Connection[],
  metadata?: { description?: string; author?: string; tags?: string[] }
): string {
  const workflowData: WorkflowYAML = {
    name,
    description: metadata?.description,
    version: '1.0.0',
    metadata: {
      createdAt: new Date().toISOString(),
      author: metadata?.author,
      tags: metadata?.tags || [],
    },
    blocks: blocks.map(block => ({
      id: block.id,
      type: block.type,
      name: block.data.name,
      position: {
        x: block.position.x,
        y: block.position.y,
      },
      config: block.data.config,
    })),
    connections: connections.map(conn => ({
      id: conn.id,
      from: conn.source,
      to: conn.target,
      fromHandle: conn.sourceHandle,
      toHandle: conn.targetHandle,
    })),
  };

  return yaml.dump(workflowData, {
    indent: 2,
    lineWidth: -1,
    noRefs: true,
    sortKeys: false,
  });
}

export function yamlToWorkflow(yamlContent: string): {
  name: string;
  blocks: WorkflowBlock[];
  connections: Connection[];
  metadata?: {
    description?: string;
    author?: string;
    tags?: string[];
    version?: string;
  };
} {
  try {
    const data = yaml.load(yamlContent) as WorkflowYAML;
    
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid YAML format');
    }

    if (!data.name || !Array.isArray(data.blocks) || !Array.isArray(data.connections)) {
      throw new Error('Missing required fields: name, blocks, or connections');
    }

    const blocks: WorkflowBlock[] = data.blocks.map(block => ({
      id: block.id,
      type: block.type as WorkflowBlock['type'],
      position: {
        x: block.position.x,
        y: block.position.y,
      },
      data: {
        name: block.name,
        config: block.config || {},
      },
    }));

    const connections: Connection[] = data.connections.map(conn => ({
      id: conn.id,
      source: conn.from,
      target: conn.to,
      sourceHandle: conn.fromHandle,
      targetHandle: conn.toHandle,
    }));

    return {
      name: data.name,
      blocks,
      connections,
      metadata: {
        description: data.description,
        author: data.metadata?.author,
        tags: data.metadata?.tags,
        version: data.version,
      },
    };
  } catch (error: any) {
    throw new Error(`Failed to parse YAML: ${error.message}`);
  }
}

export function validateWorkflowYAML(yamlContent: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  try {
    const data = yaml.load(yamlContent) as any;
    
    if (!data || typeof data !== 'object') {
      errors.push('YAML must contain a valid object');
      return { valid: false, errors };
    }

    // Check required fields
    if (!data.name || typeof data.name !== 'string') {
      errors.push('Missing or invalid "name" field');
    }

    if (!Array.isArray(data.blocks)) {
      errors.push('Missing or invalid "blocks" array');
    } else {
      data.blocks.forEach((block: any, index: number) => {
        if (!block.id) errors.push(`Block ${index}: missing "id"`);
        if (!block.type) errors.push(`Block ${index}: missing "type"`);
        if (!block.name) errors.push(`Block ${index}: missing "name"`);
        if (!block.position || typeof block.position.x !== 'number' || typeof block.position.y !== 'number') {
          errors.push(`Block ${index}: invalid position`);
        }
      });
    }

    if (!Array.isArray(data.connections)) {
      errors.push('Missing or invalid "connections" array');
    } else {
      data.connections.forEach((conn: any, index: number) => {
        if (!conn.id) errors.push(`Connection ${index}: missing "id"`);
        if (!conn.from) errors.push(`Connection ${index}: missing "from"`);
        if (!conn.to) errors.push(`Connection ${index}: missing "to"`);
      });
    }

    return { valid: errors.length === 0, errors };
  } catch (error: any) {
    errors.push(`YAML parsing error: ${error.message}`);
    return { valid: false, errors };
  }
}