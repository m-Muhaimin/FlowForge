import { useState } from 'react';
import { useWorkflowStore } from '@/store/workflow-store';
import { useToast } from '@/hooks/use-toast';
import { yamlToWorkflow, validateWorkflowYAML } from '@/utils/yaml-converter';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, AlertTriangle, CheckCircle } from 'lucide-react';

interface YamlImportDialogProps {
  children: React.ReactNode;
}

export default function YamlImportDialog({ children }: YamlImportDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [yamlContent, setYamlContent] = useState('');
  const [validation, setValidation] = useState<{ valid: boolean; errors: string[] } | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  
  const { setWorkflowName, resetWorkflow, loadWorkflow } = useWorkflowStore();
  const { toast } = useToast();

  const handleYamlChange = (content: string) => {
    setYamlContent(content);
    if (content.trim()) {
      const result = validateWorkflowYAML(content);
      setValidation(result);
    } else {
      setValidation(null);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.yaml') && !file.name.endsWith('.yml')) {
        toast({
          title: "Invalid File Type",
          description: "Please select a YAML file (.yaml or .yml)",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        handleYamlChange(content);
      };
      reader.readAsText(file);
    }
  };

  const handleImport = async () => {
    if (!yamlContent.trim()) {
      toast({
        title: "No Content",
        description: "Please enter YAML content or upload a file.",
        variant: "destructive",
      });
      return;
    }

    if (!validation?.valid) {
      toast({
        title: "Invalid YAML",
        description: "Please fix the validation errors before importing.",
        variant: "destructive",
      });
      return;
    }

    setIsImporting(true);
    try {
      const workflowData = yamlToWorkflow(yamlContent);
      
      // Reset current workflow and load new one
      resetWorkflow();
      setWorkflowName(workflowData.name);
      loadWorkflow({
        id: `imported-${Date.now()}`,
        name: workflowData.name,
        blocks: workflowData.blocks,
        connections: workflowData.connections,
      });

      setIsOpen(false);
      setYamlContent('');
      setValidation(null);
      
      toast({
        title: "Workflow Imported",
        description: `Successfully imported "${workflowData.name}" with ${workflowData.blocks.length} blocks.`,
      });
    } catch (error: any) {
      toast({
        title: "Import Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleCancel = () => {
    setIsOpen(false);
    setYamlContent('');
    setValidation(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto" data-testid="yaml-import-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Upload className="w-5 h-5" />
            <span>Import Workflow from YAML</span>
          </DialogTitle>
          <DialogDescription>
            Import a workflow configuration from YAML format. You can paste YAML content directly or upload a .yaml/.yml file.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* File Upload */}
          <div>
            <Label htmlFor="file-upload">Upload YAML File</Label>
            <input
              id="file-upload"
              type="file"
              accept=".yaml,.yml"
              onChange={handleFileUpload}
              className="block w-full text-sm text-muted-foreground
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-medium
                file:bg-primary file:text-primary-foreground
                hover:file:bg-primary/90 mt-1"
              data-testid="input-yaml-file"
            />
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or paste YAML content</span>
            </div>
          </div>

          {/* YAML Content */}
          <div>
            <Label htmlFor="yaml-content">YAML Content</Label>
            <Textarea
              id="yaml-content"
              placeholder={`name: "My Workflow"
description: "A sample workflow"
version: "1.0.0"
blocks:
  - id: "start-1"
    type: "agent"
    name: "AI Assistant"
    position:
      x: 100
      y: 100
    config:
      model: "gpt-4-turbo"
      systemPrompt: "You are a helpful assistant"
connections: []`}
              value={yamlContent}
              onChange={(e) => handleYamlChange(e.target.value)}
              rows={12}
              className="font-mono text-sm"
              data-testid="textarea-yaml-content"
            />
          </div>

          {/* Validation Results */}
          {validation && (
            <Alert variant={validation.valid ? "default" : "destructive"}>
              <div className="flex items-center space-x-2">
                {validation.valid ? (
                  <CheckCircle className="w-4 h-4 text-green-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
                <AlertDescription>
                  {validation.valid ? (
                    "YAML is valid and ready to import"
                  ) : (
                    <div>
                      <p className="font-medium mb-1">Validation errors:</p>
                      <ul className="list-disc list-inside space-y-1">
                        {validation.errors.map((error, index) => (
                          <li key={index} className="text-sm">{error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </AlertDescription>
              </div>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} data-testid="button-cancel">
            Cancel
          </Button>
          <Button 
            onClick={handleImport} 
            disabled={!validation?.valid || isImporting}
            data-testid="button-import"
          >
            {isImporting ? 'Importing...' : 'Import Workflow'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}