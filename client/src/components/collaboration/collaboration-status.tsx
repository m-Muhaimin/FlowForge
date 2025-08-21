import { useWorkflowStore } from '@/store/workflow-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users, Wifi, WifiOff } from 'lucide-react';

export default function CollaborationStatus() {
  const { collaborators, isCollaborating } = useWorkflowStore();

  return (
    <TooltipProvider>
      <div className="flex items-center space-x-2">
        {/* Connection Status */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge variant={isCollaborating ? "default" : "secondary"} className="space-x-1">
              {isCollaborating ? (
                <Wifi className="w-3 h-3" />
              ) : (
                <WifiOff className="w-3 h-3" />
              )}
              <span>{isCollaborating ? 'Live' : 'Offline'}</span>
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            {isCollaborating 
              ? 'Connected to collaboration server' 
              : 'Not connected to collaboration server'
            }
          </TooltipContent>
        </Tooltip>

        {/* Collaborators Count */}
        {collaborators.length > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 space-x-1">
                <Users className="w-4 h-4" />
                <span>{collaborators.length}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <div className="space-y-1">
                <p className="font-medium">Active collaborators:</p>
                {collaborators.map(user => (
                  <div key={user.id} className="flex items-center space-x-2">
                    <Avatar className="w-4 h-4">
                      <AvatarFallback className="text-xs">
                        {user.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{user.name}</span>
                  </div>
                ))}
              </div>
            </TooltipContent>
          </Tooltip>
        )}

        {/* Individual Collaborator Avatars */}
        {collaborators.length > 0 && (
          <div className="flex -space-x-2">
            {collaborators.slice(0, 3).map(user => (
              <Tooltip key={user.id}>
                <TooltipTrigger asChild>
                  <Avatar className="w-6 h-6 border-2 border-background">
                    <AvatarFallback className="text-xs">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>
                  {user.name}
                </TooltipContent>
              </Tooltip>
            ))}
            {collaborators.length > 3 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Avatar className="w-6 h-6 border-2 border-background">
                    <AvatarFallback className="text-xs">
                      +{collaborators.length - 3}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>
                  {collaborators.length - 3} more collaborators
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}