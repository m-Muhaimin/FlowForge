import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from 'ws';
import { storage } from "./storage";
import { insertWorkflowSchema } from "@shared/schema";
import { workflowExecutor } from "./services/workflow-executor";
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

  // Real workflow execution
  app.post("/api/workflows/:id/execute", async (req, res) => {
    try {
      const workflow = await storage.getWorkflow(req.params.id);
      if (!workflow) {
        return res.status(404).json({ error: "Workflow not found" });
      }

      const { apiKeys, variables, input } = req.body;

      // Execute workflow with real AI services
      const executionResult = await workflowExecutor.executeWorkflow({
        workflowId: workflow.id,
        blocks: workflow.blocks as any[],
        connections: workflow.connections as any[],
        input: input || 'Hello, please help me get started with this workflow.',
        apiKeys: apiKeys || {},
        variables: variables || {},
      });

      res.json(executionResult);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to execute workflow" });
    }
  });

  // Get execution status
  app.get("/api/executions/:id", async (req, res) => {
    try {
      const execution = workflowExecutor.getExecution(req.params.id);
      if (!execution) {
        return res.status(404).json({ error: "Execution not found" });
      }
      res.json(execution);
    } catch (error) {
      res.status(500).json({ error: "Failed to get execution status" });
    }
  });

  const httpServer = createServer(app);
  
  // WebSocket Server for real-time collaboration
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store connected clients and their rooms
  const rooms = new Map<string, Set<WebSocket>>();
  const clientRooms = new Map<WebSocket, string>();
  const clientInfo = new Map<WebSocket, { id: string; name: string; cursor?: { x: number; y: number } }>();

  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');

    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        
        switch (data.type) {
          case 'join-room':
            handleJoinRoom(ws, data);
            break;
          case 'leave-room':
            handleLeaveRoom(ws);
            break;
          case 'cursor-update':
            handleCursorUpdate(ws, data);
            break;
          case 'block-update':
            handleBlockUpdate(ws, data);
            break;
          case 'connection-update':
            handleConnectionUpdate(ws, data);
            break;
          case 'block-add':
            handleBlockAdd(ws, data);
            break;
          case 'block-remove':
            handleBlockRemove(ws, data);
            break;
          default:
            console.log('Unknown message type:', data.type);
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      handleLeaveRoom(ws);
      console.log('WebSocket client disconnected');
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  function handleJoinRoom(ws: WebSocket, data: any) {
    const { roomId, user } = data;
    
    // Leave current room if any
    handleLeaveRoom(ws);
    
    // Join new room
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Set());
    }
    
    const room = rooms.get(roomId)!;
    room.add(ws);
    clientRooms.set(ws, roomId);
    clientInfo.set(ws, { id: user.id, name: user.name, cursor: user.cursor });
    
    // Notify other clients in the room
    broadcastToRoom(roomId, {
      type: 'user-joined',
      user: { id: user.id, name: user.name, cursor: user.cursor }
    }, ws);
    
    // Send current collaborators to new client
    const collaborators = Array.from(room)
      .filter(client => client !== ws && client.readyState === WebSocket.OPEN)
      .map(client => clientInfo.get(client))
      .filter(Boolean);
    
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'room-joined',
        collaborators
      }));
    }
  }

  function handleLeaveRoom(ws: WebSocket) {
    const roomId = clientRooms.get(ws);
    if (!roomId) return;
    
    const room = rooms.get(roomId);
    const userInfo = clientInfo.get(ws);
    
    if (room) {
      room.delete(ws);
      if (room.size === 0) {
        rooms.delete(roomId);
      } else if (userInfo) {
        broadcastToRoom(roomId, {
          type: 'user-left',
          userId: userInfo.id
        });
      }
    }
    
    clientRooms.delete(ws);
    clientInfo.delete(ws);
  }

  function handleCursorUpdate(ws: WebSocket, data: any) {
    const roomId = clientRooms.get(ws);
    const userInfo = clientInfo.get(ws);
    
    if (!roomId || !userInfo) return;
    
    userInfo.cursor = data.cursor;
    clientInfo.set(ws, userInfo);
    
    broadcastToRoom(roomId, {
      type: 'cursor-updated',
      userId: userInfo.id,
      cursor: data.cursor
    }, ws);
  }

  function handleBlockUpdate(ws: WebSocket, data: any) {
    const roomId = clientRooms.get(ws);
    if (!roomId) return;
    
    broadcastToRoom(roomId, {
      type: 'block-updated',
      blockId: data.blockId,
      updates: data.updates,
      userId: clientInfo.get(ws)?.id
    }, ws);
  }

  function handleConnectionUpdate(ws: WebSocket, data: any) {
    const roomId = clientRooms.get(ws);
    if (!roomId) return;
    
    broadcastToRoom(roomId, {
      type: 'connection-updated',
      connectionId: data.connectionId,
      updates: data.updates,
      userId: clientInfo.get(ws)?.id
    }, ws);
  }

  function handleBlockAdd(ws: WebSocket, data: any) {
    const roomId = clientRooms.get(ws);
    if (!roomId) return;
    
    broadcastToRoom(roomId, {
      type: 'block-added',
      block: data.block,
      userId: clientInfo.get(ws)?.id
    }, ws);
  }

  function handleBlockRemove(ws: WebSocket, data: any) {
    const roomId = clientRooms.get(ws);
    if (!roomId) return;
    
    broadcastToRoom(roomId, {
      type: 'block-removed',
      blockId: data.blockId,
      userId: clientInfo.get(ws)?.id
    }, ws);
  }

  function broadcastToRoom(roomId: string, message: any, excludeClient?: WebSocket) {
    const room = rooms.get(roomId);
    if (!room) return;
    
    const messageStr = JSON.stringify(message);
    room.forEach(client => {
      if (client !== excludeClient && client.readyState === WebSocket.OPEN) {
        client.send(messageStr);
      }
    });
  }

  return httpServer;
}
