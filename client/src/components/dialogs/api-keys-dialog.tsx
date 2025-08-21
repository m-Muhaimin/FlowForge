import { useState } from 'react';
import { useWorkflowStore } from '@/store/workflow-store';
import { useToast } from '@/hooks/use-toast';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Key, Eye, EyeOff, ExternalLink } from 'lucide-react';

interface ApiKeysDialogProps {
  children: React.ReactNode;
}

export default function ApiKeysDialog({ children }: ApiKeysDialogProps) {
  const { apiKeys, setApiKey } = useWorkflowStore();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [showKeys, setShowKeys] = useState({ openai: false, anthropic: false });
  const [tempKeys, setTempKeys] = useState({
    openai: apiKeys.openai,
    anthropic: apiKeys.anthropic,
  });

  const handleSave = () => {
    setApiKey('openai', tempKeys.openai);
    setApiKey('anthropic', tempKeys.anthropic);
    setIsOpen(false);
    toast({
      title: "API Keys Saved",
      description: "Your API keys have been saved securely in your browser.",
    });
  };

  const handleCancel = () => {
    setTempKeys({
      openai: apiKeys.openai,
      anthropic: apiKeys.anthropic,
    });
    setIsOpen(false);
  };

  const toggleShowKey = (provider: 'openai' | 'anthropic') => {
    setShowKeys(prev => ({ ...prev, [provider]: !prev[provider] }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-2xl" data-testid="api-keys-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Key className="w-5 h-5" />
            <span>API Keys Configuration</span>
          </DialogTitle>
          <DialogDescription>
            Configure your AI service API keys to enable real workflow execution.
            Keys are stored securely in your browser and never sent to our servers.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="openai" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="openai">OpenAI</TabsTrigger>
            <TabsTrigger value="anthropic">Anthropic</TabsTrigger>
          </TabsList>

          <TabsContent value="openai" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">OpenAI API Key</CardTitle>
                <CardDescription>
                  Required for GPT models (GPT-4, GPT-3.5, etc.)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="openai-key">API Key</Label>
                  <div className="relative">
                    <Input
                      id="openai-key"
                      type={showKeys.openai ? "text" : "password"}
                      placeholder="sk-..."
                      value={tempKeys.openai}
                      onChange={(e) => setTempKeys(prev => ({ ...prev, openai: e.target.value }))}
                      className="pr-10"
                      data-testid="input-openai-key"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => toggleShowKey('openai')}
                      data-testid="button-toggle-openai-key"
                    >
                      {showKeys.openai ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">How to get your OpenAI API key:</p>
                  <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                    <li>Visit <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center">platform.openai.com/api-keys <ExternalLink className="w-3 h-3 ml-1" /></a></li>
                    <li>Sign in or create an account</li>
                    <li>Click "Create new secret key"</li>
                    <li>Copy and paste the key here</li>
                  </ol>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="anthropic" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Anthropic API Key</CardTitle>
                <CardDescription>
                  Required for Claude models (Claude 3 Opus, Sonnet, etc.)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="anthropic-key">API Key</Label>
                  <div className="relative">
                    <Input
                      id="anthropic-key"
                      type={showKeys.anthropic ? "text" : "password"}
                      placeholder="sk-ant-..."
                      value={tempKeys.anthropic}
                      onChange={(e) => setTempKeys(prev => ({ ...prev, anthropic: e.target.value }))}
                      className="pr-10"
                      data-testid="input-anthropic-key"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => toggleShowKey('anthropic')}
                      data-testid="button-toggle-anthropic-key"
                    >
                      {showKeys.anthropic ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">How to get your Anthropic API key:</p>
                  <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                    <li>Visit <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center">console.anthropic.com <ExternalLink className="w-3 h-3 ml-1" /></a></li>
                    <li>Sign in or create an account</li>
                    <li>Navigate to "API Keys" in the settings</li>
                    <li>Create a new key and copy it here</li>
                  </ol>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} data-testid="button-cancel">
            Cancel
          </Button>
          <Button onClick={handleSave} data-testid="button-save">
            Save API Keys
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}