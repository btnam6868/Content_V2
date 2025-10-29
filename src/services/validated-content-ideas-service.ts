import { AIService } from '../ai-service.js';
import { AIProvider } from '../types.js';
import {
  getSystemPrompt,
  getUserPrompt,
  parseIdeasFromResponse,
  validateIdeas,
  formatValidationErrors,
  ContentIdeaGenerationParams,
  GeneratedIdea,
  ValidationResult,
} from '../prompts/content-ideas-prompt.js';
import { DatabaseClient } from './content-ideas-service.js';

/**
 * Enhanced Content Ideas Service with validation and retry
 * If validation fails, automatically retries with AI
 */
export class ValidatedContentIdeasService {
  constructor(
    private aiService: AIService,
    private db?: DatabaseClient
  ) {}

  /**
   * Generate content ideas with automatic validation and retry
   * If AI returns invalid data, automatically retry up to maxValidationRetries times
   */
  async generateIdeasWithValidation(
    params: ContentIdeaGenerationParams & {
      provider?: AIProvider;
      model?: string;
      temperature?: number;
      maxValidationRetries?: number;
    }
  ): Promise<{
    ideas: GeneratedIdea[];
    metadata: {
      provider: AIProvider;
      model: string;
      latencyMs: number;
      tokensUsed?: number;
      validationRetries: number;
      validationResult: ValidationResult;
    };
  }> {
    const {
      persona,
      industry,
      numberOfIdeas = 10,
      provider = 'gemini',
      model = 'gemini-2.5-flash-exp',
      temperature = 0.8,
      maxValidationRetries = 3,
    } = params;

    // Validate input
    if (!persona || persona.trim().length === 0) {
      throw new Error('Persona is required');
    }

    if (!industry || industry.trim().length === 0) {
      throw new Error('Industry is required');
    }

    console.log('='.repeat(80));
    console.log('Starting content ideas generation with validation');
    console.log('Persona:', persona);
    console.log('Industry:', industry);
    console.log('Provider:', provider);
    console.log('Model:', model);
    console.log('Max validation retries:', maxValidationRetries);
    console.log('='.repeat(80));

    const totalStartTime = Date.now();
    let validationRetries = 0;
    let lastValidationResult: ValidationResult | null = null;

    // Retry loop for validation failures
    while (validationRetries <= maxValidationRetries) {
      try {
        console.log(`\nAttempt ${validationRetries + 1}/${maxValidationRetries + 1}`);
        console.log('-'.repeat(80));

        // Generate prompts
        const systemPrompt = getSystemPrompt();
        const userPrompt = getUserPrompt({ persona, industry, numberOfIdeas });

        // Add validation instructions to prompt on retry
        const enhancedUserPrompt = validationRetries > 0 && lastValidationResult
          ? this.addValidationFeedback(userPrompt, lastValidationResult)
          : userPrompt;

        console.log('Calling AI service...');
        const startTime = Date.now();

        // Call AI service
        const response = await this.aiService.generateContent({
          prompt: enhancedUserPrompt,
          provider,
          model,
          temperature,
          maxTokens: 4000,
          systemPrompt,
          maxRetries: 2, // AI service internal retries (for network errors)
        });

        const latencyMs = Date.now() - startTime;

        console.log(`AI response received in ${latencyMs}ms`);
        console.log(`Tokens used: ${response.usage?.totalTokens || 'N/A'}`);

        // Parse response
        console.log('Parsing response...');
        const ideas = parseIdeasFromResponse(response.content);
        console.log(`Parsed ${ideas.length} ideas`);

        // Validate ideas
        console.log('Validating ideas...');
        const validationResult = validateIdeas(ideas);

        lastValidationResult = validationResult;

        if (validationResult.isValid) {
          console.log('✓ Validation PASSED');

          if (validationResult.warnings.length > 0) {
            console.log(`\nWarnings (${validationResult.warnings.length}):`);
            validationResult.warnings.forEach((warning, index) => {
              console.log(`  ${index + 1}. ${warning}`);
            });
          }

          const totalLatencyMs = Date.now() - totalStartTime;

          console.log('\n' + '='.repeat(80));
          console.log('✓ Generation completed successfully!');
          console.log(`  Total time: ${totalLatencyMs}ms`);
          console.log(`  Validation retries: ${validationRetries}`);
          console.log(`  Ideas generated: ${ideas.length}`);
          console.log('='.repeat(80));

          return {
            ideas,
            metadata: {
              provider: response.provider,
              model: response.model,
              latencyMs: totalLatencyMs,
              tokensUsed: response.usage?.totalTokens,
              validationRetries,
              validationResult,
            },
          };
        } else {
          // Validation failed
          console.error('✗ Validation FAILED');
          console.error(formatValidationErrors(validationResult));

          if (validationRetries >= maxValidationRetries) {
            console.error('\n' + '='.repeat(80));
            console.error('✗ Max validation retries reached. Giving up.');
            console.error('='.repeat(80));

            throw new Error(
              `Validation failed after ${maxValidationRetries + 1} attempts:\n${formatValidationErrors(validationResult)}`
            );
          }

          console.log(`\nRetrying with validation feedback... (${validationRetries + 1}/${maxValidationRetries})`);
          validationRetries++;

          // Wait before retry (exponential backoff)
          const retryDelay = 1000 * Math.pow(2, validationRetries - 1);
          console.log(`Waiting ${retryDelay}ms before retry...`);
          await this.sleep(retryDelay);
        }
      } catch (error) {
        // Parsing or other errors
        console.error('✗ Error during generation:', error);

        if (validationRetries >= maxValidationRetries) {
          console.error('\n' + '='.repeat(80));
          console.error('✗ Max validation retries reached after error. Giving up.');
          console.error('='.repeat(80));
          throw error;
        }

        console.log(`\nRetrying after error... (${validationRetries + 1}/${maxValidationRetries})`);
        validationRetries++;

        // Wait before retry
        const retryDelay = 1000 * Math.pow(2, validationRetries - 1);
        console.log(`Waiting ${retryDelay}ms before retry...`);
        await this.sleep(retryDelay);
      }
    }

    // This should never be reached
    throw new Error('Unexpected error in validation retry logic');
  }

  /**
   * Add validation feedback to prompt on retry
   */
  private addValidationFeedback(
    originalPrompt: string,
    validationResult: ValidationResult
  ): string {
    let feedback = '\n\n⚠️ PREVIOUS ATTEMPT HAD VALIDATION ERRORS. PLEASE FIX:\n\n';

    validationResult.errors.forEach((error, index) => {
      feedback += `${index + 1}. Idea #${error.ideaIndex + 1} - ${error.field}: ${error.message}\n`;
    });

    feedback += '\n⚠️ ENSURE ALL REQUIRED FIELDS ARE PRESENT AND VALID:\n';
    feedback += '- title: non-empty string (5-200 chars)\n';
    feedback += '- description: non-empty string (10-1000 chars)\n';
    feedback += '- rationale: non-empty string (10-1000 chars) - WHY this idea fits the persona/industry\n';
    feedback += '- contentType: string\n';
    feedback += '- targetPlatform: string\n';
    feedback += '- hashtags: array of strings\n';
    feedback += '- keyPoints: array of strings\n\n';

    return originalPrompt + feedback;
  }

  /**
   * Generate and save ideas with validation
   */
  async generateAndSaveIdeasWithValidation(
    params: ContentIdeaGenerationParams & {
      provider?: AIProvider;
      model?: string;
      temperature?: number;
      maxValidationRetries?: number;
    }
  ): Promise<{
    id: number;
    ideas: GeneratedIdea[];
    metadata: {
      provider: AIProvider;
      model: string;
      latencyMs: number;
      tokensUsed?: number;
      validationRetries: number;
      validationResult: ValidationResult;
    };
  }> {
    // Generate ideas with validation
    const result = await this.generateIdeasWithValidation(params);

    // Save to database
    if (this.db) {
      const dbResult = await this.db.query(
        `INSERT INTO content_ideas (persona, industry, ai_provider, ai_model, ideas)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [
          params.persona,
          params.industry,
          result.metadata.provider,
          result.metadata.model,
          JSON.stringify(result.ideas),
        ]
      );

      const contentIdeasId = dbResult.rows[0].id;

      // Insert individual idea items
      for (const idea of result.ideas) {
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

      console.log(`\n✓ Saved ${result.ideas.length} ideas to database (ID: ${contentIdeasId})`);

      return {
        id: contentIdeasId,
        ...result,
      };
    }

    // If no database, return with mock ID
    return {
      id: -1,
      ...result,
    };
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
