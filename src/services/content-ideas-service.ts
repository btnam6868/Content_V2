import { AIService } from '../ai-service.js';
import { AIProvider } from '../types.js';
import {
  getSystemPrompt,
  getUserPrompt,
  parseIdeasFromResponse,
  validateIdeas,
  ContentIdeaGenerationParams,
  GeneratedIdea,
} from '../prompts/content-ideas-prompt.js';

/**
 * Database interface (to be implemented with your DB library)
 */
export interface DatabaseClient {
  query(sql: string, params: any[]): Promise<any>;
}

/**
 * Content Ideas Service
 * Generates and manages content ideas using AI
 */
export class ContentIdeasService {
  constructor(
    private aiService: AIService,
    private db?: DatabaseClient
  ) {}

  /**
   * Generate content ideas based on persona and industry
   */
  async generateIdeas(
    params: ContentIdeaGenerationParams & {
      provider?: AIProvider;
      model?: string;
      temperature?: number;
    }
  ): Promise<{
    ideas: GeneratedIdea[];
    metadata: {
      provider: AIProvider;
      model: string;
      latencyMs: number;
      tokensUsed?: number;
    };
  }> {
    const {
      persona,
      industry,
      numberOfIdeas = 10,
      provider = 'gemini',
      model = 'gemini-2.5-flash-exp',
      temperature = 0.8,
    } = params;

    // Validate input
    if (!persona || persona.trim().length === 0) {
      throw new Error('Persona is required');
    }

    if (!industry || industry.trim().length === 0) {
      throw new Error('Industry is required');
    }

    // Generate prompts
    const systemPrompt = getSystemPrompt();
    const userPrompt = getUserPrompt({ persona, industry, numberOfIdeas });

    console.log('Generating content ideas...');
    console.log('Persona:', persona);
    console.log('Industry:', industry);
    console.log('Provider:', provider);
    console.log('Model:', model);

    // Call AI service
    const response = await this.aiService.generateContent({
      prompt: userPrompt,
      provider,
      model,
      temperature,
      maxTokens: 4000,
      systemPrompt,
      maxRetries: 3,
    });

    console.log('AI response received');
    console.log('Latency:', response.latencyMs + 'ms');
    console.log('Tokens:', response.usage?.totalTokens);

    // Parse and validate ideas
    const ideas = parseIdeasFromResponse(response.content);

    if (!validateIdeas(ideas)) {
      throw new Error('Generated ideas failed validation');
    }

    console.log(`Successfully generated ${ideas.length} ideas`);

    return {
      ideas,
      metadata: {
        provider: response.provider,
        model: response.model,
        latencyMs: response.latencyMs,
        tokensUsed: response.usage?.totalTokens,
      },
    };
  }

  /**
   * Save generated ideas to database
   */
  async saveIdeas(
    persona: string,
    industry: string,
    ideas: GeneratedIdea[],
    metadata: {
      provider: AIProvider;
      model: string;
      latencyMs?: number;
      tokensUsed?: number;
    }
  ): Promise<number> {
    if (!this.db) {
      throw new Error('Database client not configured');
    }

    // Insert into content_ideas table
    const result = await this.db.query(
      `INSERT INTO content_ideas (persona, industry, ai_provider, ai_model, ideas)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [persona, industry, metadata.provider, metadata.model, JSON.stringify(ideas)]
    );

    const contentIdeasId = result.rows[0].id;

    // Insert individual idea items
    for (const idea of ideas) {
      await this.db.query(
        `INSERT INTO idea_items (content_ideas_id, title, description, content_type, target_platform, hashtags)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          contentIdeasId,
          idea.title,
          idea.description,
          idea.contentType,
          idea.targetPlatform,
          idea.hashtags,
        ]
      );
    }

    console.log(`Saved ${ideas.length} ideas to database (ID: ${contentIdeasId})`);

    return contentIdeasId;
  }

  /**
   * Generate and save ideas in one operation
   */
  async generateAndSaveIdeas(
    params: ContentIdeaGenerationParams & {
      provider?: AIProvider;
      model?: string;
      temperature?: number;
    }
  ): Promise<{
    id: number;
    ideas: GeneratedIdea[];
    metadata: {
      provider: AIProvider;
      model: string;
      latencyMs: number;
      tokensUsed?: number;
    };
  }> {
    // Generate ideas
    const result = await this.generateIdeas(params);

    // Save to database
    const id = await this.saveIdeas(
      params.persona,
      params.industry,
      result.ideas,
      result.metadata
    );

    return {
      id,
      ...result,
    };
  }

  /**
   * Get saved ideas by ID
   */
  async getIdeasById(id: number): Promise<{
    persona: string;
    industry: string;
    ideas: GeneratedIdea[];
    provider: string;
    model: string;
    createdAt: Date;
  } | null> {
    if (!this.db) {
      throw new Error('Database client not configured');
    }

    const result = await this.db.query(
      `SELECT * FROM content_ideas WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];

    return {
      persona: row.persona,
      industry: row.industry,
      ideas: row.ideas,
      provider: row.ai_provider,
      model: row.ai_model,
      createdAt: row.created_at,
    };
  }

  /**
   * Get recent ideas
   */
  async getRecentIdeas(limit: number = 10): Promise<
    Array<{
      id: number;
      persona: string;
      industry: string;
      ideasCount: number;
      provider: string;
      model: string;
      createdAt: Date;
    }>
  > {
    if (!this.db) {
      throw new Error('Database client not configured');
    }

    const result = await this.db.query(
      `SELECT
        id,
        persona,
        industry,
        jsonb_array_length(ideas) as ideas_count,
        ai_provider,
        ai_model,
        created_at
       FROM content_ideas
       ORDER BY created_at DESC
       LIMIT $1`,
      [limit]
    );

    return result.rows.map((row: any) => ({
      id: row.id,
      persona: row.persona,
      industry: row.industry,
      ideasCount: row.ideas_count,
      provider: row.ai_provider,
      model: row.ai_model,
      createdAt: row.created_at,
    }));
  }

  /**
   * Search ideas by persona or industry
   */
  async searchIdeas(query: string): Promise<
    Array<{
      id: number;
      persona: string;
      industry: string;
      ideasCount: number;
      createdAt: Date;
    }>
  > {
    if (!this.db) {
      throw new Error('Database client not configured');
    }

    const result = await this.db.query(
      `SELECT
        id,
        persona,
        industry,
        jsonb_array_length(ideas) as ideas_count,
        created_at
       FROM content_ideas
       WHERE persona ILIKE $1 OR industry ILIKE $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [`%${query}%`]
    );

    return result.rows.map((row: any) => ({
      id: row.id,
      persona: row.persona,
      industry: row.industry,
      ideasCount: row.ideas_count,
      createdAt: row.created_at,
    }));
  }
}
