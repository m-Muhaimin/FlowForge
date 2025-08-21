import { useWorkflowStore } from '@/store/workflow-store';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  MousePointer2, 
  Hand, 
  Undo2, 
  Redo2, 
  Copy, 
  Trash2 
} from 'lucide-react';

export default function FloatingToolbox() {
  const { 
    currentTool, 
    setCurrentTool, 
    selectedBlock, 
    removeBlock, 
    setSelectedBlock 
  } = useWorkflowStore();

  const handleToolSelect = (tool: 'select' | 'pan') => {
    setCurrentTool(tool);
  };

  const handleCopy = () => {
    if (selectedBlock) {
      // TODO: Implement copy functionality
      console.log('Copy block:', selectedBlock.id);
    }
  };

  const handleDelete = () => {
    if (selectedBlock) {
      removeBlock(selectedBlock.id);
      setSelectedBlock(null);
    }
  };

  const handleUndo = () => {
    // TODO: Implement undo functionality
    console.log('Undo action');
  };

  const handleRedo = () => {
    // TODO: Implement redo functionality
    console.log('Redo action');
  };

  return (
    <div 
      className="absolute top-4 left-1/2 transform -translate-x-1/2 floating-toolbox rounded-xl p-3 border border-border"
      style={{ zIndex: 10 }}
      data-testid="floating-toolbox"
    >
      <div className="flex items-center space-x-2">
        <Button
          variant={currentTool === 'select' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => handleToolSelect('select')}
          className={cn(
            currentTool === 'select' && 'bg-primary text-primary-foreground'
          )}
          data-testid="button-select-tool"
        >
          <MousePointer2 className="w-4 h-4" />
        </Button>
        
        <Button
          variant={currentTool === 'pan' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => handleToolSelect('pan')}
          className={cn(
            currentTool === 'pan' && 'bg-primary text-primary-foreground'
          )}
          data-testid="button-pan-tool"
        >
          <Hand className="w-4 h-4" />
        </Button>
        
        <div className="w-px h-6 bg-border"></div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleUndo}
          data-testid="button-undo"
        >
          <Undo2 className="w-4 h-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRedo}
          data-testid="button-redo"
        >
          <Redo2 className="w-4 h-4" />
        </Button>
        
        <div className="w-px h-6 bg-border"></div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          disabled={!selectedBlock}
          data-testid="button-copy"
        >
          <Copy className="w-4 h-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          disabled={!selectedBlock}
          data-testid="button-delete"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
