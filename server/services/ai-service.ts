import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

export interface AIExecutionContext {
  input: any;
  variables: Record<string, any>;
  apiKeys: {
    openai?: string;
    anthropic?: string;
  };
}

export interface AIExecutionResult {
  success: boolean;
  output?: any;
  error?: string;
  tokens?: {
    prompt: number;
    completion: number;
    total: number;
  };
}

export class AIService {
  async executeOpenAI(config: any, context: AIExecutionContext): Promise<AIExecutionResult> {
    try {
      if (!context.apiKeys.openai) {
        return {
          success: false,
          error: 'OpenAI API key not provided'
        };
      }

      const openai = new OpenAI({
        apiKey: context.apiKeys.openai,
      });

      const systemPrompt = this.processTemplate(config.systemPrompt || 'You are a helpful assistant.', context);
      const userMessage = this.processTemplate(String(context.input || ''), context);

      const response = await openai.chat.completions.create({
        model: config.model || 'gpt-4-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        temperature: config.temperature || 0.7,
        max_tokens: config.maxTokens || 500,
        stream: false,
      });

      const output = response.choices[0]?.message?.content || '';

      return {
        success: true,
        output,
        tokens: {
          prompt: response.usage?.prompt_tokens || 0,
          completion: response.usage?.completion_tokens || 0,
          total: response.usage?.total_tokens || 0,
        }
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'OpenAI execution failed'
      };
    }
  }

  async executeAnthropic(config: any, context: AIExecutionContext): Promise<AIExecutionResult> {
    try {
      if (!context.apiKeys.anthropic) {
        return {
          success: false,
          error: 'Anthropic API key not provided'
        };
      }

      const anthropic = new Anthropic({
        apiKey: context.apiKeys.anthropic,
      });

      const systemPrompt = this.processTemplate(config.systemPrompt || 'You are a helpful assistant.', context);
      const userMessage = this.processTemplate(String(context.input || ''), context);

      const response = await anthropic.messages.create({
        model: config.model || 'claude-3-sonnet-20240229',
        system: systemPrompt,
        messages: [
          { role: 'user', content: userMessage }
        ],
        temperature: config.temperature || 0.7,
        max_tokens: config.maxTokens || 500,
      });

      const output = response.content[0]?.type === 'text' ? response.content[0].text : '';

      return {
        success: true,
        output,
        tokens: {
          prompt: response.usage.input_tokens,
          completion: response.usage.output_tokens,
          total: response.usage.input_tokens + response.usage.output_tokens,
        }
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Anthropic execution failed'
      };
    }
  }

  private processTemplate(template: string, context: AIExecutionContext): string {
    let processed = template;
    
    // Replace variables like {{variable_name}}
    Object.entries(context.variables).forEach(([key, value]) => {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      processed = processed.replace(regex, String(value));
    });

    // Replace {{input}} with the current input
    processed = processed.replace(/\{\{input\}\}/g, String(context.input || ''));

    return processed;
  }
}

export const aiService = new AIService();