/**
 * Express/Fastify API endpoint for content ideas generation
 * This is a framework-agnostic example - adapt to your framework
 */

import { AIService } from '../ai-service.js';
import { ContentIdeasService } from '../services/content-ideas-service.js';
import { AIProvider } from '../types.js';

/**
 * Request body for generating content ideas
 */
export interface GenerateIdeasRequest {
  persona: string;
  industry: string;
  numberOfIdeas?: number;
  provider?: AIProvider;
  model?: string;
  temperature?: number;
}

/**
 * Response for generating content ideas
 */
export interface GenerateIdeasResponse {
  success: boolean;
  data?: {
    id: number;
    ideas: Array<{
      title: string;
      description: string;
      contentType: string;
      targetPlatform: string;
      hashtags: string[];
      keyPoints: string[];
    }>;
    metadata: {
      provider: string;
      model: string;
      latencyMs: number;
      tokensUsed?: number;
    };
  };
  error?: string;
}

/**
 * Content Ideas API Handler
 */
export class ContentIdeasAPI {
  constructor(
    private contentIdeasService: ContentIdeasService
  ) {}

  /**
   * POST /api/content-ideas/generate
   * Generate content ideas based on persona and industry
   */
  async generateIdeas(
    request: GenerateIdeasRequest
  ): Promise<GenerateIdeasResponse> {
    try {
      // Validate input
      if (!request.persona || request.persona.trim().length === 0) {
        return {
          success: false,
          error: 'Persona is required',
        };
      }

      if (!request.industry || request.industry.trim().length === 0) {
        return {
          success: false,
          error: 'Industry is required',
        };
      }

      // Set defaults
      const numberOfIdeas = request.numberOfIdeas || 10;
      const provider = request.provider || 'gemini';
      const model = request.model || this.getDefaultModel(provider);
      const temperature = request.temperature ?? 0.8;

      // Generate and save ideas
      const result = await this.contentIdeasService.generateAndSaveIdeas({
        persona: request.persona,
        industry: request.industry,
        numberOfIdeas,
        provider,
        model,
        temperature,
      });

      return {
        success: true,
        data: {
          id: result.id,
          ideas: result.ideas,
          metadata: result.metadata,
        },
      };
    } catch (error) {
      console.error('Error generating ideas:', error);

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * GET /api/content-ideas/:id
   * Get saved ideas by ID
   */
  async getIdeasById(id: number): Promise<GenerateIdeasResponse> {
    try {
      const result = await this.contentIdeasService.getIdeasById(id);

      if (!result) {
        return {
          success: false,
          error: 'Ideas not found',
        };
      }

      return {
        success: true,
        data: {
          id,
          ideas: result.ideas,
          metadata: {
            provider: result.provider,
            model: result.model,
            latencyMs: 0,
          },
        },
      };
    } catch (error) {
      console.error('Error fetching ideas:', error);

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * GET /api/content-ideas/recent
   * Get recent ideas
   */
  async getRecentIdeas(limit: number = 10) {
    try {
      const ideas = await this.contentIdeasService.getRecentIdeas(limit);

      return {
        success: true,
        data: ideas,
      };
    } catch (error) {
      console.error('Error fetching recent ideas:', error);

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * GET /api/content-ideas/search?q=query
   * Search ideas by persona or industry
   */
  async searchIdeas(query: string) {
    try {
      if (!query || query.trim().length === 0) {
        return {
          success: false,
          error: 'Search query is required',
        };
      }

      const ideas = await this.contentIdeasService.searchIdeas(query);

      return {
        success: true,
        data: ideas,
      };
    } catch (error) {
      console.error('Error searching ideas:', error);

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Get default model for a provider
   */
  private getDefaultModel(provider: AIProvider): string {
    const defaults: Record<AIProvider, string> = {
      openai: 'gpt-4o-mini',
      gemini: 'gemini-2.5-flash-exp',
      anthropic: 'claude-3-5-sonnet-20241022',
      deepseek: 'deepseek-chat',
    };

    return defaults[provider];
  }
}

/**
 * Express.js example routes
 */
export function setupExpressRoutes(app: any, apiHandler: ContentIdeasAPI) {
  // Generate ideas
  app.post('/api/content-ideas/generate', async (req: any, res: any) => {
    const result = await apiHandler.generateIdeas(req.body);
    res.json(result);
  });

  // Get ideas by ID
  app.get('/api/content-ideas/:id', async (req: any, res: any) => {
    const id = parseInt(req.params.id);
    const result = await apiHandler.getIdeasById(id);
    res.json(result);
  });

  // Get recent ideas
  app.get('/api/content-ideas/recent', async (req: any, res: any) => {
    const limit = parseInt(req.query.limit) || 10;
    const result = await apiHandler.getRecentIdeas(limit);
    res.json(result);
  });

  // Search ideas
  app.get('/api/content-ideas/search', async (req: any, res: any) => {
    const query = req.query.q as string;
    const result = await apiHandler.searchIdeas(query);
    res.json(result);
  });
}

/**
 * Fastify example routes
 */
export function setupFastifyRoutes(app: any, apiHandler: ContentIdeasAPI) {
  // Generate ideas
  app.post('/api/content-ideas/generate', async (request: any, reply: any) => {
    const result = await apiHandler.generateIdeas(request.body);
    return result;
  });

  // Get ideas by ID
  app.get('/api/content-ideas/:id', async (request: any, reply: any) => {
    const id = parseInt(request.params.id);
    const result = await apiHandler.getIdeasById(id);
    return result;
  });

  // Get recent ideas
  app.get('/api/content-ideas/recent', async (request: any, reply: any) => {
    const limit = parseInt(request.query.limit) || 10;
    const result = await apiHandler.getRecentIdeas(limit);
    return result;
  });

  // Search ideas
  app.get('/api/content-ideas/search', async (request: any, reply: any) => {
    const query = request.query.q as string;
    const result = await apiHandler.searchIdeas(query);
    return result;
  });
}
