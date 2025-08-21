import { useCallback, useRef, useEffect, useState } from 'react';
import { useWorkflowStore } from '@/store/workflow-store';
import { useToast } from '@/hooks/use-toast';
import WorkflowBlock from './workflow-block';
import { WorkflowBlock as WorkflowBlockType, Connection } from '@/types/workflow';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, Maximize } from 'lucide-react';

export default function WorkflowCanvas() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const { toast } = useToast();

  const {
    blocks,
    connections,
    canvasZoom,
    canvasOffset,
    currentTool,
    selectedBlock,
    addBlock,
    setCanvasZoom,
    setCanvasOffset,
    setSelectedBlock,
    addConnection,
  } = useWorkflowStore();

  // Handle canvas drop for new blocks
  const handleCanvasDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const blockType = e.dataTransfer.getData('text/plain');
    const rect = canvasRef.current?.getBoundingClientRect();
    
    if (!rect) return;

    const x = (e.clientX - rect.left - canvasOffset.x) / canvasZoom;
    const y = (e.clientY - rect.top - canvasOffset.y) / canvasZoom;

    const newBlock: WorkflowBlockType = {
      id: `${blockType}-${Date.now()}`,
      type: blockType as WorkflowBlockType['type'],
      position: { x, y },
      data: {
        name: getBlockDisplayName(blockType),
        config: getDefaultBlockConfig(blockType),
      },
    };

    addBlock(newBlock);
    toast({
      title: "Block Added",
      description: `${getBlockDisplayName(blockType)} block added to canvas.`,
    });
  }, [addBlock, canvasOffset, canvasZoom, toast]);

  // Handle canvas drag for panning (optimized)
  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (currentTool === 'pan' || e.button === 1) { // Middle mouse button
      e.preventDefault();
      setIsDraggingCanvas(true);
      setDragStart({ x: e.clientX, y: e.clientY });
      setSelectedBlock(null);
    }
  }, [currentTool, setSelectedBlock]);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDraggingCanvas && dragStart) {
      e.preventDefault();
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;
      
      // Use requestAnimationFrame for smooth panning
      requestAnimationFrame(() => {
        setCanvasOffset(prev => ({
          x: prev.x + deltaX,
          y: prev.y + deltaY,
        }));
      });
      
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  }, [isDraggingCanvas, dragStart, setCanvasOffset]);

  const handleCanvasMouseUp = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingCanvas(false);
    setDragStart({ x: 0, y: 0 });
  }, []);

  // Zoom controls
  const handleZoomIn = () => setCanvasZoom(canvasZoom + 0.1);
  const handleZoomOut = () => setCanvasZoom(canvasZoom - 0.1);
  const handleFitToScreen = () => {
    setCanvasZoom(1);
    setCanvasOffset({ x: 0, y: 0 });
  };

  // Generate SVG path for connection
  const generateConnectionPath = (conn: Connection) => {
    const sourceBlock = blocks.find((b: WorkflowBlockType) => b.id === conn.source);
    const targetBlock = blocks.find((b: WorkflowBlockType) => b.id === conn.target);
    
    if (!sourceBlock || !targetBlock) return '';

    const sourceX = sourceBlock.position.x + 192; // Block width
    const sourceY = sourceBlock.position.y + 60; // Half block height
    const targetX = targetBlock.position.x;
    const targetY = targetBlock.position.y + 60;

    const controlPointOffset = Math.abs(targetX - sourceX) * 0.5;
    const control1X = sourceX + controlPointOffset;
    const control2X = targetX - controlPointOffset;

    return `M ${sourceX} ${sourceY} C ${control1X} ${sourceY}, ${control2X} ${targetY}, ${targetX} ${targetY}`;
  };

  // Memoized connection paths to avoid recalculation on every render
  const connectionPaths = useCallback(() => {
    return connections.map(conn => ({
      id: conn.id,
      path: generateConnectionPath(conn)
    }));
  }, [blocks, connections]);

  // Update connections when blocks move (optimized)
  useEffect(() => {
    if (svgRef.current && connections.length > 0) {
      const paths = svgRef.current.querySelectorAll('.connection-line');
      const calculatedPaths = connectionPaths();
      
      calculatedPaths.forEach(({ path }, index) => {
        const pathElement = paths[index] as SVGPathElement;
        if (pathElement && path) {
          pathElement.setAttribute('d', path);
        }
      });
    }
  }, [connectionPaths]);

  return (
    <div 
      className="w-full h-full relative bg-background overflow-hidden"
      data-testid="workflow-canvas"
    >
      {/* Canvas Container */}
      <div
        ref={canvasRef}
        className="absolute inset-0 canvas-grid cursor-grab active:cursor-grabbing"
        onDrop={handleCanvasDrop}
        onDragOver={(e) => e.preventDefault()}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onMouseLeave={handleCanvasMouseUp}
        style={{
          transform: `translate(${canvasOffset.x}px, ${canvasOffset.y}px) scale(${canvasZoom})`,
          transformOrigin: '0 0',
          willChange: 'transform',
        }}
        data-testid="canvas-container"
      >
        {/* SVG for Connections */}
        <svg 
          ref={svgRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 1 }}
        >
          {connections.map((conn: Connection) => (
            <path
              key={conn.id}
              className="connection-line"
              d={generateConnectionPath(conn)}
              data-testid={`connection-${conn.id}`}
            />
          ))}
        </svg>

        {/* Workflow Blocks */}
        <div className="absolute inset-0" style={{ zIndex: 2 }}>
          {blocks.map((block: WorkflowBlockType) => (
            <WorkflowBlock
              key={block.id}
              block={block}
              isSelected={selectedBlock?.id === block.id}
            />
          ))}
        </div>
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-4 right-4 zoom-controls rounded-xl p-2 border border-border" style={{ zIndex: 10 }}>
        <div className="flex flex-col space-y-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomIn}
            disabled={canvasZoom >= 3}
            data-testid="button-zoom-in"
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
          <div className="text-xs text-center text-muted-foreground font-mono py-1" data-testid="text-zoom-level">
            {Math.round(canvasZoom * 100)}%
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomOut}
            disabled={canvasZoom <= 0.1}
            data-testid="button-zoom-out"
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          <div className="w-full h-px bg-border my-1"></div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleFitToScreen}
            data-testid="button-fit-screen"
          >
            <Maximize className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// Helper functions for block creation
function getBlockDisplayName(type: string): string {
  const names: Record<string, string> = {
    agent: 'AI Agent',
    function: 'Function',
    api: 'API Call',
    condition: 'Condition',
    router: 'Router',
    evaluator: 'Evaluator',
    response: 'Response',
    webhook: 'Webhook',
  };
  return names[type] || type;
}

function getDefaultBlockConfig(type: string): Record<string, unknown> {
  const configs: Record<string, Record<string, unknown>> = {
    agent: {
      model: 'gpt-4-turbo',
      systemPrompt: 'You are a helpful assistant.',
      temperature: 0.7,
      maxTokens: 500,
      streaming: false,
    },
    function: {
      code: '// Your function code here\nreturn { result: "success" };',
      language: 'javascript',
    },
    api: {
      url: 'https://api.example.com/endpoint',
      method: 'GET',
      headers: {},
      body: '',
    },
    condition: {
      condition: 'input.confidence > 0.8',
      trueOutput: 'high_confidence',
      falseOutput: 'low_confidence',
    },
    router: {
      routes: [
        { condition: 'intent === "support"', output: 'support_flow' },
        { condition: 'intent === "sales"', output: 'sales_flow' },
      ],
      defaultOutput: 'general_flow',
    },
    evaluator: {
      expression: 'input.score * 100',
      outputType: 'number',
    },
    response: {
      template: 'Thank you for your message!',
      format: 'text',
    },
    webhook: {
      url: 'https://webhook.example.com/endpoint',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
  };
  return configs[type] || {};
}
