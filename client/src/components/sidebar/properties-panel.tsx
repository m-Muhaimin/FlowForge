import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useWorkflowStore } from '@/store/workflow-store';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { X, Trash2, TestTube } from 'lucide-react';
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

const blockConfigSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  config: z.record(z.unknown()),
});

type BlockConfigForm = z.infer<typeof blockConfigSchema>;

export default function PropertiesPanel() {
  const { selectedBlock, updateBlock, removeBlock, setSelectedBlock } = useWorkflowStore();
  const { toast } = useToast();

  const form = useForm<BlockConfigForm>({
    resolver: zodResolver(blockConfigSchema),
    defaultValues: selectedBlock ? {
      name: selectedBlock.data.name,
      description: selectedBlock.data.config.description as string || '',
      config: selectedBlock.data.config,
    } : undefined,
  });

  if (!selectedBlock) {
    return (
      <div className="w-80 bg-card border-l border-border flex flex-col" data-testid="properties-panel-empty">
        <div className="p-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Properties</h2>
        </div>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center text-muted-foreground">
            <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mx-auto mb-3">
              <Bot className="w-6 h-6" />
            </div>
            <p className="text-sm">Select a block to edit its properties</p>
          </div>
        </div>
      </div>
    );
  }

  const getBlockIcon = () => {
    const iconProps = { className: "w-5 h-5" };
    switch (selectedBlock.type) {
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
    switch (selectedBlock.type) {
      case 'agent':
      case 'function':
      case 'api':
        return 'text-primary bg-primary/10';
      case 'condition':
      case 'router':
      case 'evaluator':
        return 'text-secondary bg-secondary/10';
      case 'response':
      case 'webhook':
        return 'text-emerald bg-emerald/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  const handleSubmit = (data: BlockConfigForm) => {
    updateBlock(selectedBlock.id, {
      data: {
        name: data.name,
        config: {
          ...data.config,
          description: data.description,
        },
      },
    });
    
    toast({
      title: "Block Updated",
      description: "Block properties have been saved successfully.",
    });
  };

  const handleDelete = () => {
    removeBlock(selectedBlock.id);
    setSelectedBlock(null);
    toast({
      title: "Block Deleted",
      description: "Block has been removed from the workflow.",
    });
  };

  const handleTest = () => {
    toast({
      title: "Test Block",
      description: "Block testing functionality would be implemented here.",
    });
  };

  const renderBlockSpecificConfig = () => {
    const config = selectedBlock.data.config;

    switch (selectedBlock.type) {
      case 'agent':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="model">AI Model</Label>
              <Select 
                value={config.model as string || 'gpt-4-turbo'}
                onValueChange={(value) => form.setValue('config.model', value)}
              >
                <SelectTrigger data-testid="select-ai-model">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                  <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                  <SelectItem value="claude-3-opus">Claude 3 Opus</SelectItem>
                  <SelectItem value="claude-3-sonnet">Claude 3 Sonnet</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="systemPrompt">System Prompt</Label>
              <Textarea
                {...form.register('config.systemPrompt')}
                placeholder="You are a helpful assistant..."
                rows={4}
                className="font-mono text-sm"
                data-testid="textarea-system-prompt"
              />
            </div>

            <div>
              <Label>Temperature: {(config.temperature as number) || 0.7}</Label>
              <Slider
                value={[config.temperature as number || 0.7]}
                onValueChange={(value) => form.setValue('config.temperature', value[0])}
                max={2}
                min={0}
                step={0.1}
                className="mt-2"
                data-testid="slider-temperature"
              />
            </div>

            <div>
              <Label htmlFor="maxTokens">Max Tokens</Label>
              <Input
                {...form.register('config.maxTokens', { valueAsNumber: true })}
                type="number"
                placeholder="500"
                className="font-mono"
                data-testid="input-max-tokens"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="streaming">Stream Response</Label>
              <Switch
                checked={config.streaming as boolean || false}
                onCheckedChange={(checked) => form.setValue('config.streaming', checked)}
                data-testid="switch-streaming"
              />
            </div>
          </div>
        );

      case 'function':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="language">Language</Label>
              <Select
                value={config.language as string || 'javascript'}
                onValueChange={(value) => form.setValue('config.language', value)}
              >
                <SelectTrigger data-testid="select-language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                  <SelectItem value="python">Python</SelectItem>
                  <SelectItem value="typescript">TypeScript</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="code">Function Code</Label>
              <Textarea
                {...form.register('config.code')}
                placeholder="// Your function code here..."
                rows={8}
                className="font-mono text-sm"
                data-testid="textarea-function-code"
              />
            </div>
          </div>
        );

      case 'api':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="url">URL</Label>
              <Input
                {...form.register('config.url')}
                placeholder="https://api.example.com/endpoint"
                data-testid="input-api-url"
              />
            </div>

            <div>
              <Label htmlFor="method">Method</Label>
              <Select
                value={config.method as string || 'GET'}
                onValueChange={(value) => form.setValue('config.method', value)}
              >
                <SelectTrigger data-testid="select-http-method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                  <SelectItem value="DELETE">DELETE</SelectItem>
                  <SelectItem value="PATCH">PATCH</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="headers">Headers (JSON)</Label>
              <Textarea
                {...form.register('config.headers')}
                placeholder='{"Content-Type": "application/json"}'
                rows={3}
                className="font-mono text-sm"
                data-testid="textarea-api-headers"
              />
            </div>

            <div>
              <Label htmlFor="body">Body</Label>
              <Textarea
                {...form.register('config.body')}
                placeholder="Request body..."
                rows={4}
                className="font-mono text-sm"
                data-testid="textarea-api-body"
              />
            </div>
          </div>
        );

      case 'condition':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="condition">Condition</Label>
              <Input
                {...form.register('config.condition')}
                placeholder="input.confidence > 0.8"
                className="font-mono"
                data-testid="input-condition"
              />
            </div>

            <div>
              <Label htmlFor="trueOutput">True Output</Label>
              <Input
                {...form.register('config.trueOutput')}
                placeholder="high_confidence"
                data-testid="input-true-output"
              />
            </div>

            <div>
              <Label htmlFor="falseOutput">False Output</Label>
              <Input
                {...form.register('config.falseOutput')}
                placeholder="low_confidence"
                data-testid="input-false-output"
              />
            </div>
          </div>
        );

      case 'response':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="template">Response Template</Label>
              <Textarea
                {...form.register('config.template')}
                placeholder="Thank you for your message!"
                rows={4}
                data-testid="textarea-response-template"
              />
            </div>

            <div>
              <Label htmlFor="format">Format</Label>
              <Select
                value={config.format as string || 'text'}
                onValueChange={(value) => form.setValue('config.format', value)}
              >
                <SelectTrigger data-testid="select-response-format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Plain Text</SelectItem>
                  <SelectItem value="markdown">Markdown</SelectItem>
                  <SelectItem value="html">HTML</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center text-muted-foreground py-4">
            <p className="text-sm">No specific configuration available for this block type.</p>
          </div>
        );
    }
  };

  return (
    <div className="w-80 bg-card border-l border-border flex flex-col" data-testid="properties-panel">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Properties</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedBlock(null)}
            data-testid="button-close-properties"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Block Info */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center space-x-3 mb-2">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getBlockColor()}`}>
            {getBlockIcon()}
          </div>
          <div>
            <div className="font-medium" data-testid="text-selected-block-name">
              {selectedBlock.data.name}
            </div>
            <div className="text-sm text-muted-foreground" data-testid="text-selected-block-id">
              {selectedBlock.id}
            </div>
          </div>
        </div>
      </div>

      {/* Configuration Form */}
      <div className="flex-1 overflow-y-auto">
        <form onSubmit={form.handleSubmit(handleSubmit)} className="p-4 space-y-6">
          {/* Basic Properties */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Basic Properties</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Block Name</Label>
                <Input
                  {...form.register('name')}
                  placeholder="Block name..."
                  data-testid="input-block-name"
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  {...form.register('description')}
                  placeholder="Block description..."
                  rows={2}
                  data-testid="textarea-block-description"
                />
              </div>
            </CardContent>
          </Card>

          {/* Block-Specific Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              {renderBlockSpecificConfig()}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-2">
            <Button 
              type="submit" 
              className="w-full"
              data-testid="button-update-block"
            >
              Update Block
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              className="w-full"
              onClick={handleTest}
              data-testid="button-test-block"
            >
              <TestTube className="w-4 h-4 mr-2" />
              Test Block
            </Button>
            <Separator />
            <Button 
              type="button" 
              variant="destructive" 
              className="w-full"
              onClick={handleDelete}
              data-testid="button-delete-block"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Block
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
