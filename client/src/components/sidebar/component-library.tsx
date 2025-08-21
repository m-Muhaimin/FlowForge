import { useState } from 'react';
import { useWorkflowStore } from '@/store/workflow-store';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { 
  Bot, 
  Code, 
  Plug, 
  GitBranch, 
  Share2, 
  Calculator, 
  MessageCircle, 
  Send 
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface BlockTemplate {
  type: string;
  category: 'processing' | 'logic' | 'output';
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

const blockTemplates: BlockTemplate[] = [
  // Processing Blocks
  {
    type: 'agent',
    category: 'processing',
    name: 'Agent',
    description: 'AI assistant interaction',
    icon: <Bot className="w-4 h-4" />,
    color: 'primary',
  },
  {
    type: 'function',
    category: 'processing',
    name: 'Function',
    description: 'Custom code execution',
    icon: <Code className="w-4 h-4" />,
    color: 'emerald',
  },
  {
    type: 'api',
    category: 'processing',
    name: 'API Call',
    description: 'External service integration',
    icon: <Plug className="w-4 h-4" />,
    color: 'orange',
  },
  // Logic Blocks
  {
    type: 'condition',
    category: 'logic',
    name: 'Condition',
    description: 'If/else logic',
    icon: <GitBranch className="w-4 h-4" />,
    color: 'secondary',
  },
  {
    type: 'router',
    category: 'logic',
    name: 'Router',
    description: 'Multi-path routing',
    icon: <Share2 className="w-4 h-4" />,
    color: 'secondary',
  },
  {
    type: 'evaluator',
    category: 'logic',
    name: 'Evaluator',
    description: 'Expression evaluation',
    icon: <Calculator className="w-4 h-4" />,
    color: 'secondary',
  },
  // Output Blocks
  {
    type: 'response',
    category: 'output',
    name: 'Response',
    description: 'Send response to user',
    icon: <MessageCircle className="w-4 h-4" />,
    color: 'emerald',
  },
  {
    type: 'webhook',
    category: 'output',
    name: 'Webhook',
    description: 'Send data to external URL',
    icon: <Send className="w-4 h-4" />,
    color: 'emerald',
  },
];

export default function ComponentLibrary() {
  const [searchQuery, setSearchQuery] = useState('');
  const { sidebarCollapsed, setSidebarCollapsed } = useWorkflowStore();

  const filteredBlocks = blockTemplates.filter(block =>
    block.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    block.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categorizedBlocks = {
    processing: filteredBlocks.filter(block => block.category === 'processing'),
    logic: filteredBlocks.filter(block => block.category === 'logic'),
    output: filteredBlocks.filter(block => block.category === 'output'),
  };

  const handleDragStart = (e: React.DragEvent, blockType: string) => {
    e.dataTransfer.setData('text/plain', blockType);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const getBlockColorClasses = (color: string) => {
    const colors = {
      primary: 'hover:border-primary hover:bg-primary/5',
      secondary: 'hover:border-secondary hover:bg-secondary/5',
      emerald: 'hover:border-emerald hover:bg-emerald/5',
      orange: 'hover:border-orange-500 hover:bg-orange-50',
    };
    return colors[color as keyof typeof colors] || colors.primary;
  };

  const getIconColorClasses = (color: string) => {
    const colors = {
      primary: 'bg-primary/10 text-primary',
      secondary: 'bg-secondary/10 text-secondary',
      emerald: 'bg-emerald/10 text-emerald',
      orange: 'bg-orange-100 text-orange-500',
    };
    return colors[color as keyof typeof colors] || colors.primary;
  };

  if (sidebarCollapsed) {
    return (
      <div className="w-12 bg-card border-r border-border flex flex-col items-center py-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSidebarCollapsed(false)}
          data-testid="button-expand-sidebar"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="w-80 bg-card border-r border-border flex flex-col sidebar-panel" data-testid="component-library">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-foreground">Components</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarCollapsed(true)}
            data-testid="button-collapse-sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
        <div className="relative">
          <Input
            type="text"
            placeholder="Search components..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-components"
          />
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
        </div>
      </div>

      {/* Component Categories */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Processing Blocks */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">
            Processing Blocks
          </h3>
          <div className="space-y-2">
            {categorizedBlocks.processing.map((block) => (
              <div
                key={block.type}
                className={cn(
                  "block-component p-3 border border-border rounded-lg cursor-move transition-all block-shadow",
                  getBlockColorClasses(block.color)
                )}
                draggable="true"
                onDragStart={(e) => handleDragStart(e, block.type)}
                data-testid={`component-${block.type}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center",
                    getIconColorClasses(block.color)
                  )}>
                    {block.icon}
                  </div>
                  <div>
                    <div className="font-medium text-sm">{block.name}</div>
                    <div className="text-xs text-muted-foreground">{block.description}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Logic Blocks */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">
            Logic Blocks
          </h3>
          <div className="space-y-2">
            {categorizedBlocks.logic.map((block) => (
              <div
                key={block.type}
                className={cn(
                  "block-component p-3 border border-border rounded-lg cursor-move transition-all block-shadow",
                  getBlockColorClasses(block.color)
                )}
                draggable="true"
                onDragStart={(e) => handleDragStart(e, block.type)}
                data-testid={`component-${block.type}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center",
                    getIconColorClasses(block.color)
                  )}>
                    {block.icon}
                  </div>
                  <div>
                    <div className="font-medium text-sm">{block.name}</div>
                    <div className="text-xs text-muted-foreground">{block.description}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Output Blocks */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">
            Output Blocks
          </h3>
          <div className="space-y-2">
            {categorizedBlocks.output.map((block) => (
              <div
                key={block.type}
                className={cn(
                  "block-component p-3 border border-border rounded-lg cursor-move transition-all block-shadow",
                  getBlockColorClasses(block.color)
                )}
                draggable="true"
                onDragStart={(e) => handleDragStart(e, block.type)}
                data-testid={`component-${block.type}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center",
                    getIconColorClasses(block.color)
                  )}>
                    {block.icon}
                  </div>
                  <div>
                    <div className="font-medium text-sm">{block.name}</div>
                    <div className="text-xs text-muted-foreground">{block.description}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
