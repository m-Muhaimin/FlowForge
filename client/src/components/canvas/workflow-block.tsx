import { useState, useCallback } from 'react';
import { useWorkflowStore } from '@/store/workflow-store';
import { WorkflowBlock as WorkflowBlockType } from '@/types/workflow';
import { cn } from '@/lib/utils';
import { 
  Bot, 
  Code, 
  Plug, 
  GitBranch, 
  Share2, 
  Calculator, 
  MessageCircle, 
  Send,
  MoreVertical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface WorkflowBlockProps {
  block: WorkflowBlockType;
  isSelected: boolean;
}

export default function WorkflowBlock({ block, isSelected }: WorkflowBlockProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  const { 
    updateBlock, 
    removeBlock, 
    setSelectedBlock,
    canvasZoom,
  } = useWorkflowStore();

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedBlock(block);
    setIsDragging(true);
    setDragStart({
      x: e.clientX / canvasZoom - block.position.x,
      y: e.clientY / canvasZoom - block.position.y,
    });
  }, [block, setSelectedBlock, canvasZoom]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging) {
      const newX = e.clientX / canvasZoom - dragStart.x;
      const newY = e.clientY / canvasZoom - dragStart.y;
      
      updateBlock(block.id, {
        position: { x: newX, y: newY }
      });
    }
  }, [isDragging, dragStart, block.id, updateBlock, canvasZoom]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const getBlockIcon = () => {
    const iconProps = { className: "w-4 h-4" };
    switch (block.type) {
      case 'agent': return <Bot {...iconProps} />;
      case 'function': return <Code {...iconProps} />;
      case 'api': return <Plug {...iconProps} />;
      case 'condition': return <GitBranch {...iconProps} />;
      case 'router': return <Share2 {...iconProps} />;
      case 'evaluator': return <Calculator {...iconProps} />;
      case 'response': return <MessageCircle {...iconProps} />;
      case 'webhook': return <Send {...iconProps} />;
      default: return <Bot {...iconProps} />;
    }
  };

  const getBlockColor = () => {
    switch (block.type) {
      case 'agent':
      case 'function':
      case 'api':
        return 'border-primary bg-primary/5';
      case 'condition':
      case 'router':
      case 'evaluator':
        return 'border-secondary bg-secondary/5';
      case 'response':
      case 'webhook':
        return 'border-emerald bg-emerald/5';
      default:
        return 'border-border bg-card';
    }
  };

  const getBlockInfo = () => {
    const config = block.data.config;
    switch (block.type) {
      case 'agent':
        return config.model as string || 'AI Model';
      case 'function':
        return config.language as string || 'JavaScript';
      case 'api':
        return config.method as string || 'GET';
      case 'condition':
        return config.condition as string || 'Condition';
      default:
        return 'Block';
    }
  };

  const handleDelete = () => {
    removeBlock(block.id);
  };

  const handleDuplicate = () => {
    const newBlock: WorkflowBlockType = {
      ...block,
      id: `${block.type}-${Date.now()}`,
      position: {
        x: block.position.x + 20,
        y: block.position.y + 20,
      },
    };
    // Note: This would require adding a duplicate action to the store
  };

  return (
    <div
      className={cn(
        "absolute bg-card border-2 rounded-xl p-4 w-48 block-shadow cursor-move select-none transition-all",
        getBlockColor(),
        isSelected && "ring-2 ring-ring",
        isDragging && "block-dragging"
      )}
      style={{
        left: block.position.x,
        top: block.position.y,
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      data-testid={`block-${block.id}`}
    >
      {/* Block Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <div className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center",
            block.type === 'agent' || block.type === 'function' || block.type === 'api' 
              ? 'bg-primary/10 text-primary'
              : block.type === 'condition' || block.type === 'router' || block.type === 'evaluator'
              ? 'bg-secondary/10 text-secondary'
              : 'bg-emerald/10 text-emerald'
          )}>
            {getBlockIcon()}
          </div>
          <div className="font-medium text-sm truncate" data-testid={`text-block-name-${block.id}`}>
            {block.data.name}
          </div>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
              data-testid={`button-block-menu-${block.id}`}
            >
              <MoreVertical className="w-3 h-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={handleDuplicate}>
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleDelete} className="text-destructive">
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Block Info */}
      <div className="text-sm text-muted-foreground mb-2" data-testid={`text-block-info-${block.id}`}>
        {block.data.config.description as string || 'No description'}
      </div>
      
      {/* Block Type Badge */}
      <div className="text-xs font-mono bg-muted px-2 py-1 rounded" data-testid={`text-block-type-${block.id}`}>
        {getBlockInfo()}
      </div>

      {/* Connection Points */}
      <div className="absolute -left-2 top-1/2 w-4 h-4 bg-muted-foreground rounded-full connection-point transform -translate-y-1/2 hover:bg-emerald transition-colors" data-testid={`connection-input-${block.id}`}></div>
      <div className="absolute -right-2 top-1/2 w-4 h-4 bg-muted-foreground rounded-full connection-point transform -translate-y-1/2 hover:bg-emerald transition-colors" data-testid={`connection-output-${block.id}`}></div>
      
      {/* Additional connection points for router/condition blocks */}
      {(block.type === 'condition' || block.type === 'router') && (
        <div className="absolute -right-2 top-1/3 w-4 h-4 bg-muted-foreground rounded-full connection-point transform -translate-y-1/2 hover:bg-emerald transition-colors" data-testid={`connection-true-${block.id}`}></div>
      )}
    </div>
  );
}
