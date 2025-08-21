import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useWorkflowStore } from '@/store/workflow-store';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Store, 
  Search, 
  Download, 
  Star, 
  Users, 
  Clock, 
  Share,
  Heart,
  TrendingUp
} from 'lucide-react';

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  author: string;
  category: string;
  tags: string[];
  downloads: number;
  rating: number;
  created: string;
  blocks: any[];
  connections: any[];
  featured: boolean;
}

interface TemplateMarketplaceDialogProps {
  children: React.ReactNode;
}

// Mock template data - in a real app, this would come from an API
const mockTemplates: WorkflowTemplate[] = [
  {
    id: 'template-1',
    name: 'Customer Support AI',
    description: 'Automated customer support workflow with sentiment analysis and intelligent routing',
    author: 'FlowBuilder Team',
    category: 'Customer Service',
    tags: ['ai', 'support', 'automation', 'sentiment'],
    downloads: 1247,
    rating: 4.8,
    created: '2024-01-15',
    blocks: [],
    connections: [],
    featured: true,
  },
  {
    id: 'template-2',
    name: 'Content Generator',
    description: 'Multi-step content creation workflow with research, writing, and editing stages',
    author: 'Content Studio',
    category: 'Content Creation',
    tags: ['writing', 'research', 'seo', 'content'],
    downloads: 892,
    rating: 4.6,
    created: '2024-01-20',
    blocks: [],
    connections: [],
    featured: true,
  },
  {
    id: 'template-3',
    name: 'Data Analysis Pipeline',
    description: 'Complete data processing workflow with validation, transformation, and visualization',
    author: 'DataFlow Inc',
    category: 'Data Processing',
    tags: ['data', 'analysis', 'pipeline', 'visualization'],
    downloads: 634,
    rating: 4.4,
    created: '2024-01-25',
    blocks: [],
    connections: [],
    featured: false,
  },
  {
    id: 'template-4',
    name: 'E-commerce Order Processing',
    description: 'Automated order processing with inventory checks, payment processing, and notifications',
    author: 'Commerce Hub',
    category: 'E-commerce',
    tags: ['ecommerce', 'orders', 'inventory', 'payments'],
    downloads: 1156,
    rating: 4.7,
    created: '2024-02-01',
    blocks: [],
    connections: [],
    featured: true,
  },
  {
    id: 'template-5',
    name: 'Social Media Scheduler',
    description: 'Multi-platform social media posting workflow with content optimization',
    author: 'Social Tools',
    category: 'Marketing',
    tags: ['social', 'scheduling', 'marketing', 'optimization'],
    downloads: 723,
    rating: 4.3,
    created: '2024-02-05',
    blocks: [],
    connections: [],
    featured: false,
  },
];

export default function TemplateMarketplaceDialog({ children }: TemplateMarketplaceDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { loadWorkflow, resetWorkflow, setWorkflowName } = useWorkflowStore();
  const { toast } = useToast();

  // Filter templates based on search and category
  const filteredTemplates = mockTemplates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const featuredTemplates = filteredTemplates.filter(template => template.featured);
  const categories = [...new Set(mockTemplates.map(t => t.category))];

  const handleUseTemplate = (template: WorkflowTemplate) => {
    try {
      resetWorkflow();
      setWorkflowName(template.name);
      loadWorkflow({
        id: `template-${Date.now()}`,
        name: template.name,
        blocks: template.blocks,
        connections: template.connections,
      });

      setIsOpen(false);
      toast({
        title: "Template Loaded",
        description: `Successfully loaded "${template.name}" template.`,
      });
    } catch (error: any) {
      toast({
        title: "Error Loading Template",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map(star => (
          <Star 
            key={star} 
            className={`w-3 h-3 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
          />
        ))}
        <span className="text-xs text-muted-foreground ml-1">{rating}</span>
      </div>
    );
  };

  const TemplateCard = ({ template }: { template: WorkflowTemplate }) => (
    <Card className="group hover:shadow-lg transition-all duration-200" data-testid={`template-${template.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            <CardTitle className="text-base leading-tight flex items-center space-x-2">
              <span>{template.name}</span>
              {template.featured && (
                <Badge variant="secondary" className="text-xs">Featured</Badge>
              )}
            </CardTitle>
            <p className="text-sm text-muted-foreground">by {template.author}</p>
          </div>
          <Button 
            size="sm" 
            onClick={() => handleUseTemplate(template)}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
            data-testid={`button-use-${template.id}`}
          >
            <Download className="w-3 h-3 mr-1" />
            Use
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {template.description}
        </p>
        
        <div className="flex flex-wrap gap-1">
          {template.tags.slice(0, 3).map(tag => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
          {template.tags.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{template.tags.length - 3}
            </Badge>
          )}
        </div>
        
        <Separator />
        
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center space-x-3">
            {renderStars(template.rating)}
            <div className="flex items-center space-x-1">
              <Download className="w-3 h-3" />
              <span>{template.downloads.toLocaleString()}</span>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span>{new Date(template.created).toLocaleDateString()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[85vh]" data-testid="template-marketplace-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Store className="w-5 h-5" />
            <span>Template Marketplace</span>
          </DialogTitle>
          <DialogDescription>
            Discover and use pre-built workflow templates to jumpstart your automation projects.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
              <Input
                placeholder="Search templates, tags, or categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-templates"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-input bg-background rounded-md text-sm"
              data-testid="select-category-filter"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Template Content */}
          <Tabs defaultValue="featured" className="space-y-4">
            <TabsList>
              <TabsTrigger value="featured" className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4" />
                <span>Featured</span>
              </TabsTrigger>
              <TabsTrigger value="all" className="flex items-center space-x-2">
                <Store className="w-4 h-4" />
                <span>All Templates</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="featured" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Featured Templates</h3>
                <Badge variant="secondary">{featuredTemplates.length} templates</Badge>
              </div>
              <ScrollArea className="h-96">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pr-4">
                  {featuredTemplates.map(template => (
                    <TemplateCard key={template.id} template={template} />
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="all" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">All Templates</h3>
                <Badge variant="secondary">{filteredTemplates.length} templates</Badge>
              </div>
              <ScrollArea className="h-96">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pr-4">
                  {filteredTemplates.map(template => (
                    <TemplateCard key={template.id} template={template} />
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>

          {filteredTemplates.length === 0 && (
            <div className="text-center py-12">
              <Store className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No templates found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search criteria or browse different categories.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}