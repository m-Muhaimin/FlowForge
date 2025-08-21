import { type Workflow, type InsertWorkflow, type BlockConfig, type Connection } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getWorkflow(id: string): Promise<Workflow | undefined>;
  getAllWorkflows(): Promise<Workflow[]>;
  createWorkflow(workflow: InsertWorkflow): Promise<Workflow>;
  updateWorkflow(id: string, workflow: Partial<InsertWorkflow>): Promise<Workflow | undefined>;
  deleteWorkflow(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private workflows: Map<string, Workflow>;

  constructor() {
    this.workflows = new Map();
    
    // Initialize with a sample workflow
    const sampleWorkflow: Workflow = {
      id: "sample-workflow",
      name: "Customer Support Chatbot",
      description: "AI-powered customer support workflow with intent routing",
      blocks: [
        {
          id: "start-1",
          type: "agent",
          position: { x: 100, y: 150 },
          data: {
            name: "Start",
            config: {
              description: "Workflow entry point"
            }
          }
        },
        {
          id: "agent-1",
          type: "agent",
          position: { x: 400, y: 250 },
          data: {
            name: "AI Agent",
            config: {
              model: "gpt-4-turbo",
              systemPrompt: "You are a helpful customer support assistant. Provide clear, accurate, and friendly responses to customer inquiries.",
              temperature: 0.7,
              maxTokens: 500,
              streaming: true
            }
          }
        },
        {
          id: "condition-1",
          type: "condition",
          position: { x: 400, y: 450 },
          data: {
            name: "Check Intent",
            config: {
              condition: "confidence > 0.8",
              description: "Route based on user intent"
            }
          }
        },
        {
          id: "response-1",
          type: "response",
          position: { x: 700, y: 400 },
          data: {
            name: "Send Response",
            config: {
              description: "Return to user"
            }
          }
        }
      ] as BlockConfig[],
      connections: [
        {
          id: "conn-1",
          source: "start-1",
          target: "agent-1"
        },
        {
          id: "conn-2",
          source: "agent-1",
          target: "condition-1"
        },
        {
          id: "conn-3",
          source: "condition-1",
          target: "response-1"
        }
      ] as Connection[],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.workflows.set(sampleWorkflow.id, sampleWorkflow);
  }

  async getWorkflow(id: string): Promise<Workflow | undefined> {
    return this.workflows.get(id);
  }

  async getAllWorkflows(): Promise<Workflow[]> {
    return Array.from(this.workflows.values());
  }

  async createWorkflow(insertWorkflow: InsertWorkflow): Promise<Workflow> {
    const id = randomUUID();
    const workflow: Workflow = {
      id,
      name: insertWorkflow.name,
      description: insertWorkflow.description || null,
      blocks: insertWorkflow.blocks || [],
      connections: insertWorkflow.connections || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.workflows.set(id, workflow);
    return workflow;
  }

  async updateWorkflow(id: string, updateData: Partial<InsertWorkflow>): Promise<Workflow | undefined> {
    const existing = this.workflows.get(id);
    if (!existing) return undefined;

    const updated: Workflow = {
      ...existing,
      ...updateData,
      updatedAt: new Date(),
    };
    this.workflows.set(id, updated);
    return updated;
  }

  async deleteWorkflow(id: string): Promise<boolean> {
    return this.workflows.delete(id);
  }
}

export const storage = new MemStorage();
