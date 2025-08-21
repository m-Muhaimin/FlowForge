import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWorkflowSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all workflows
  app.get("/api/workflows", async (req, res) => {
    try {
      const workflows = await storage.getAllWorkflows();
      res.json(workflows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch workflows" });
    }
  });

  // Get specific workflow
  app.get("/api/workflows/:id", async (req, res) => {
    try {
      const workflow = await storage.getWorkflow(req.params.id);
      if (!workflow) {
        return res.status(404).json({ error: "Workflow not found" });
      }
      res.json(workflow);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch workflow" });
    }
  });

  // Create new workflow
  app.post("/api/workflows", async (req, res) => {
    try {
      const validatedData = insertWorkflowSchema.parse(req.body);
      const workflow = await storage.createWorkflow(validatedData);
      res.status(201).json(workflow);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid workflow data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create workflow" });
    }
  });

  // Update workflow
  app.patch("/api/workflows/:id", async (req, res) => {
    try {
      const partialData = insertWorkflowSchema.partial().parse(req.body);
      const workflow = await storage.updateWorkflow(req.params.id, partialData);
      if (!workflow) {
        return res.status(404).json({ error: "Workflow not found" });
      }
      res.json(workflow);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid workflow data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update workflow" });
    }
  });

  // Delete workflow
  app.delete("/api/workflows/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteWorkflow(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Workflow not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete workflow" });
    }
  });

  // Mock workflow execution
  app.post("/api/workflows/:id/execute", async (req, res) => {
    try {
      const workflow = await storage.getWorkflow(req.params.id);
      if (!workflow) {
        return res.status(404).json({ error: "Workflow not found" });
      }

      // Mock execution results
      const blocks = workflow.blocks as any[];
      const executionResult = {
        workflowId: workflow.id,
        status: "completed",
        executionTime: Math.random() * 2000 + 500, // Random execution time
        results: {
          blocksExecuted: blocks.length,
          output: "Mock workflow execution completed successfully",
          steps: blocks.map((block: any, index: number) => ({
            blockId: block.id,
            blockName: block.data.name,
            status: "completed",
            executionTime: Math.random() * 200 + 50,
            output: `Block ${block.data.name} executed successfully`
          }))
        }
      };

      // Simulate async execution with delay
      setTimeout(() => {
        res.json(executionResult);
      }, 1000);
    } catch (error) {
      res.status(500).json({ error: "Failed to execute workflow" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
