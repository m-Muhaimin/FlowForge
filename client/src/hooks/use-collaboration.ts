import { useEffect, useRef, useCallback } from 'react';
import { useWorkflowStore } from '@/store/workflow-store';
import { WorkflowBlock, Connection } from '@/types/workflow';

export interface CollaborationUser {
  id: string;
  name: string;
  cursor?: { x: number; y: number };
}

export function useCollaboration(workflowId: string | null, userId: string, userName: string) {
  const wsRef = useRef<WebSocket | null>(null);
  const cursorPositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  
  const {
    setCollaborators,
    setIsCollaborating,
    updateBlock,
    addBlock,
    removeBlock,
    addConnection,
    removeConnection,
  } = useWorkflowStore();

  const sendMessage = useCallback((message: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  const joinRoom = useCallback(() => {
    if (!workflowId) return;
    
    sendMessage({
      type: 'join-room',
      roomId: workflowId,
      user: {
        id: userId,
        name: userName,
        cursor: cursorPositionRef.current,
      }
    });
  }, [workflowId, userId, userName, sendMessage]);

  const leaveRoom = useCallback(() => {
    if (!workflowId) return;
    
    sendMessage({
      type: 'leave-room',
    });
  }, [workflowId, sendMessage]);

  const updateCursor = useCallback((x: number, y: number) => {
    cursorPositionRef.current = { x, y };
    
    sendMessage({
      type: 'cursor-update',
      cursor: { x, y }
    });
  }, [sendMessage]);

  const broadcastBlockUpdate = useCallback((blockId: string, updates: Partial<WorkflowBlock>) => {
    sendMessage({
      type: 'block-update',
      blockId,
      updates,
    });
  }, [sendMessage]);

  const broadcastBlockAdd = useCallback((block: WorkflowBlock) => {
    sendMessage({
      type: 'block-add',
      block,
    });
  }, [sendMessage]);

  const broadcastBlockRemove = useCallback((blockId: string) => {
    sendMessage({
      type: 'block-remove',
      blockId,
    });
  }, [sendMessage]);

  const broadcastConnectionUpdate = useCallback((connectionId: string, updates: Partial<Connection>) => {
    sendMessage({
      type: 'connection-update',
      connectionId,
      updates,
    });
  }, [sendMessage]);

  useEffect(() => {
    if (!workflowId) return;

    // Create WebSocket connection
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('Connected to collaboration server');
      setIsCollaborating(true);
      joinRoom();
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'room-joined':
            setCollaborators(data.collaborators || []);
            break;
            
          case 'user-joined':
            setCollaborators((prev: CollaborationUser[]) => [...prev, data.user as CollaborationUser]);
            break;
            
          case 'user-left':
            setCollaborators((prev: CollaborationUser[]) => prev.filter((user: CollaborationUser) => user.id !== data.userId));
            break;
            
          case 'cursor-updated':
            setCollaborators((prev: CollaborationUser[]) => 
              prev.map((user: CollaborationUser) => 
                user.id === data.userId 
                  ? { ...user, cursor: data.cursor }
                  : user
              )
            );
            break;
            
          case 'block-updated':
            if (data.userId !== userId) {
              updateBlock(data.blockId, data.updates);
            }
            break;
            
          case 'block-added':
            if (data.userId !== userId) {
              addBlock(data.block);
            }
            break;
            
          case 'block-removed':
            if (data.userId !== userId) {
              removeBlock(data.blockId);
            }
            break;
            
          case 'connection-updated':
            if (data.userId !== userId) {
              // Handle connection updates if needed
            }
            break;
            
          default:
            console.log('Unknown collaboration message:', data.type);
        }
      } catch (error) {
        console.error('Error processing collaboration message:', error);
      }
    };

    ws.onclose = () => {
      console.log('Disconnected from collaboration server');
      setIsCollaborating(false);
      setCollaborators([]);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsCollaborating(false);
    };

    return () => {
      leaveRoom();
      ws.close();
    };
  }, [workflowId, userId, userName]);

  return {
    updateCursor,
    broadcastBlockUpdate,
    broadcastBlockAdd,
    broadcastBlockRemove,
    broadcastConnectionUpdate,
    isConnected: wsRef.current?.readyState === WebSocket.OPEN,
  };
}