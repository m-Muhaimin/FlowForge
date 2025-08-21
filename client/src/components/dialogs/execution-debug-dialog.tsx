import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
  Play, 
  Pause, 
  Square, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Zap,
  Terminal
} from 'lucide-react';

interface ExecutionStep {
  blockId: string;
  blockName: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  startTime?: number;
  endTime?: number;
  input?: any;
  output?: any;
  error?: string;
  tokens?: {
    prompt: number;
    completion: number;
    total: number;
  };
}

interface WorkflowExecutionResult {
  id: string;
  workflowId: string;
  status: 'running' | 'completed' | 'error';
  startTime: number;
  endTime?: number;
  steps: ExecutionStep[];
  finalOutput?: any;
  totalTokens?: {
    prompt: number;
    completion: number;
    total: number;
  };
}

interface ExecutionDebugDialogProps {
  children: React.ReactNode;
  executionId?: string;
}

export default function ExecutionDebugDialog({ children, executionId }: ExecutionDebugDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Fetch execution details with polling for real-time updates
  const { data: execution, isLoading } = useQuery({
    queryKey: ['/api/executions', executionId],
    queryFn: () => executionId ? apiRequest('GET', `/api/executions/${executionId}`) : null,
    enabled: isOpen && !!executionId,
    refetchInterval: (data: any) => data?.status === 'running' ? 1000 : false,
  }) as { data: WorkflowExecutionResult | undefined; isLoading: boolean };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'running':
        return <Play className="w-4 h-4 text-blue-600" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'error':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'running':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatExecutionTime = (startTime?: number, endTime?: number) => {
    if (!startTime) return 'N/A';
    if (!endTime) return 'Running...';
    return `${endTime - startTime}ms`;
  };

  const completedSteps = execution?.steps?.filter(step => step.status === 'completed').length || 0;
  const totalSteps = execution?.steps?.length || 0;
  const progress = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh]" data-testid="execution-debug-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Terminal className="w-5 h-5" />
            <span>Workflow Execution Debugger</span>
          </DialogTitle>
          <DialogDescription>
            Step-by-step execution details and debugging information
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-muted-foreground">Loading execution details...</p>
            </div>
          </div>
        ) : execution ? (
          <div className="space-y-6">
            {/* Execution Overview */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(execution.status)}
                    <span>Execution Overview</span>
                  </div>
                  <Badge className={getStatusColor(execution.status)}>
                    {execution.status}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Duration</p>
                    <p className="font-medium">{formatExecutionTime(execution.startTime, execution.endTime)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Steps</p>
                    <p className="font-medium">{completedSteps}/{totalSteps}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Token Usage</p>
                    <p className="font-medium">{execution.totalTokens?.total || 0} tokens</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Started</p>
                    <p className="font-medium">{new Date(execution.startTime).toLocaleTimeString()}</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Progress</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Execution Steps */}
            <Card>
              <CardHeader>
                <CardTitle>Execution Steps</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-4">
                    {execution.steps?.map((step, index) => (
                      <div key={step.blockId} className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-medium">
                              {index + 1}
                            </div>
                            {getStatusIcon(step.status)}
                            <div>
                              <p className="font-medium">{step.blockName}</p>
                              <p className="text-xs text-muted-foreground">ID: {step.blockId}</p>
                            </div>
                          </div>
                          <div className="text-right text-xs text-muted-foreground">
                            <p>{formatExecutionTime(step.startTime, step.endTime)}</p>
                            {step.tokens && (
                              <p className="flex items-center space-x-1">
                                <Zap className="w-3 h-3" />
                                <span>{step.tokens.total} tokens</span>
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Step Details */}
                        <div className="ml-9 space-y-2">
                          {step.input && (
                            <div className="bg-muted p-3 rounded-md text-sm">
                              <p className="font-medium text-muted-foreground mb-1">Input:</p>
                              <div className="font-mono text-xs bg-background p-2 rounded">
                                {typeof step.input === 'string' 
                                  ? step.input 
                                  : JSON.stringify(step.input, null, 2)
                                }
                              </div>
                            </div>
                          )}
                          
                          {step.output && (
                            <div className="bg-green-50 dark:bg-green-950 p-3 rounded-md text-sm">
                              <p className="font-medium text-green-700 dark:text-green-300 mb-1">Output:</p>
                              <div className="font-mono text-xs bg-background p-2 rounded">
                                {typeof step.output === 'string' 
                                  ? step.output 
                                  : JSON.stringify(step.output, null, 2)
                                }
                              </div>
                            </div>
                          )}
                          
                          {step.error && (
                            <div className="bg-red-50 dark:bg-red-950 p-3 rounded-md text-sm">
                              <p className="font-medium text-red-700 dark:text-red-300 mb-1">Error:</p>
                              <div className="font-mono text-xs bg-background p-2 rounded text-red-600 dark:text-red-400">
                                {step.error}
                              </div>
                            </div>
                          )}
                        </div>

                        {index < execution.steps.length - 1 && (
                          <Separator className="ml-9" />
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Final Output */}
            {execution.finalOutput && (
              <Card>
                <CardHeader>
                  <CardTitle>Final Output</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-4 rounded-md font-mono text-sm">
                    {typeof execution.finalOutput === 'string' 
                      ? execution.finalOutput 
                      : JSON.stringify(execution.finalOutput, null, 2)
                    }
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No execution data available</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}