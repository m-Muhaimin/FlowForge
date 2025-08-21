import { useEffect } from 'react';
import { useParams } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useWorkflowStore } from '@/store/workflow-store';
import ComponentLibrary from '@/components/sidebar/component-library';
import PropertiesPanel from '@/components/sidebar/properties-panel';
import WorkflowCanvas from '@/components/canvas/workflow-canvas';
import FloatingToolbox from '@/components/ui/floating-toolbox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Play, 
  Save, 
  Download, 
  User, 
  Settings,
  Moon,
  Sun
} from 'lucide-react';
import { useState } from 'react';

export default function WorkflowEditor() {
  const params = useParams();
  const { toast } = useToast();
  const [darkMode, setDarkMode] = useState(false);
  
  const {
    workflowId,
    workflowName,
    blocks,
    connections,
    isExecuting,
    loadWorkflow,
    setWorkflowName,
    setIsExecuting,
    setExecutionResult
  } = useWorkflowStore();

  // Load workflow if ID provided in URL
  const { data: workflow, isLoading } = useQuery({
    queryKey: ['/api/workflows', params.id],
    enabled: !!params.id,
  });

  // Save workflow mutation
  const saveWorkflowMutation = useMutation({
    mutationFn: async () => {
      const workflowData = {
        name: workflowName,
        blocks,
        connections,
        description: `Workflow with ${blocks.length} blocks`
      };

      if (workflowId) {
        return apiRequest('PATCH', `/api/workflows/${workflowId}`, workflowData);
      } else {
        return apiRequest('POST', '/api/workflows', workflowData);
      }
    },
    onSuccess: () => {
      toast({
        title: "Workflow Saved",
        description: "Your workflow has been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/workflows'] });
    },
    onError: () => {
      toast({
        title: "Save Failed",
        description: "Failed to save workflow. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Execute workflow mutation
  const executeWorkflowMutation = useMutation({
    mutationFn: async () => {
      if (!workflowId) {
        throw new Error('No workflow to execute');
      }
      return apiRequest('POST', `/api/workflows/${workflowId}/execute`, {});
    },
    onMutate: () => {
      setIsExecuting(true);
    },
    onSuccess: async (response) => {
      const result = await response.json();
      setExecutionResult(result);
      setIsExecuting(false);
      toast({
        title: "Workflow Executed",
        description: `Workflow completed in ${result.executionTime}ms`,
      });
    },
    onError: () => {
      setIsExecuting(false);
      toast({
        title: "Execution Failed",
        description: "Failed to execute workflow. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Load workflow data when available
  useEffect(() => {
    if (workflow && typeof workflow === 'object' && 'id' in workflow) {
      const workflowData = workflow as any;
      loadWorkflow({
        id: workflowData.id,
        name: workflowData.name,
        blocks: workflowData.blocks || [],
        connections: workflowData.connections || [],
      });
    }
  }, [workflow, loadWorkflow]);

  // Toggle dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleSave = () => {
    saveWorkflowMutation.mutate();
  };

  const handleExecute = () => {
    if (blocks.length === 0) {
      toast({
        title: "No Blocks",
        description: "Add blocks to your workflow before executing.",
        variant: "destructive",
      });
      return;
    }
    executeWorkflowMutation.mutate();
  };

  const handleExport = () => {
    const exportData = {
      name: workflowName,
      blocks,
      connections,
      version: "1.0.0",
      exportedAt: new Date().toISOString(),
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${workflowName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    
    toast({
      title: "Workflow Exported",
      description: "Your workflow has been downloaded as JSON.",
    });
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading workflow...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background text-foreground" data-testid="workflow-editor">
      {/* Top Navigation */}
      <nav className="bg-card border-b border-border px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
              <Settings className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">FlowBuilder</h1>
          </div>
          <div className="flex items-center space-x-1 text-sm text-muted-foreground">
            <span>Workspace</span>
            <span className="text-xs">›</span>
            <Input 
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              className="font-medium text-foreground bg-transparent border-0 px-1 py-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0"
              data-testid="input-workflow-name"
            />
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleSave}
            disabled={saveWorkflowMutation.isPending}
            data-testid="button-save"
          >
            <Save className="w-4 h-4 mr-1.5" />
            {saveWorkflowMutation.isPending ? 'Saving...' : 'Save'}
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleExport}
            data-testid="button-export"
          >
            <Download className="w-4 h-4 mr-1.5" />
            Export
          </Button>
          <div className="w-px h-6 bg-border"></div>
          <Button 
            onClick={handleExecute}
            disabled={isExecuting}
            data-testid="button-execute"
          >
            <Play className="w-4 h-4 mr-1.5" />
            {isExecuting ? 'Running...' : 'Run Workflow'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDarkMode(!darkMode)}
            data-testid="button-theme-toggle"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
          <Button variant="ghost" size="sm" data-testid="button-user">
            <User className="w-4 h-4" />
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <ComponentLibrary />
        
        <div className="flex-1 relative">
          <WorkflowCanvas />
          <FloatingToolbox />
        </div>
        
        <PropertiesPanel />
      </div>

      {/* Status Bar */}
      <div className="bg-card border-t border-border px-6 py-2 flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center space-x-6">
          <span data-testid="text-block-count">{blocks.length} blocks connected</span>
          <span data-testid="text-last-saved">Last saved: just now</span>
          <div className="flex items-center space-x-1">
            <div className={`w-2 h-2 rounded-full ${isExecuting ? 'bg-yellow-500' : 'bg-emerald'}`}></div>
            <span data-testid="text-status">{isExecuting ? 'Executing' : 'Ready'}</span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <span>v1.2.3</span>
          <Button variant="ghost" size="sm" data-testid="button-help">
            <span className="text-xs">?</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
