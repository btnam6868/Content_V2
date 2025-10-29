/**
 * Demo script to test validation and retry logic
 */

import 'dotenv/config';
import { AIService } from './ai-service.js';
import { ValidatedContentIdeasService } from './services/validated-content-ideas-service.js';

/**
 * Mock database for demo
 */
class MockDatabaseClient {
  private storage: Map<number, any> = new Map();
  private currentId = 1;

  async query(sql: string, params: any[]): Promise<any> {
    if (sql.includes('INSERT INTO content_ideas')) {
      const id = this.currentId++;
      const [persona, industry, provider, model, ideas] = params;

      this.storage.set(id, {
        id,
        persona,
        industry,
        ai_provider: provider,
        ai_model: model,
        ideas: typeof ideas === 'string' ? JSON.parse(ideas) : ideas,
        created_at: new Date(),
      });

      return { rows: [{ id }] };
    }

    if (sql.includes('INSERT INTO idea_items')) {
      return { rows: [] };
    }

    return { rows: [] };
  }
}

/**
 * Main demo
 */
async function main() {
  console.log('\n');
  console.log('╔' + '═'.repeat(78) + '╗');
  console.log('║' + ' '.repeat(20) + 'VALIDATION & RETRY DEMO' + ' '.repeat(35) + '║');
  console.log('╚' + '═'.repeat(78) + '╝');
  console.log('\n');

  // Initialize services
  const aiService = new AIService({
    openai: process.env.OPENAI_API_KEY,
    gemini: process.env.GEMINI_API_KEY,
    anthropic: process.env.ANTHROPIC_API_KEY,
    deepseek: process.env.DEEPSEEK_API_KEY,
  });

  const db = new MockDatabaseClient();
  const validatedService = new ValidatedContentIdeasService(aiService, db);

  console.log('✓ Services initialized\n');

  // Example 1: Normal generation (should pass validation)
  console.log('━'.repeat(80));
  console.log('Example 1: Normal Generation with Validation');
  console.log('━'.repeat(80));
  console.log();

  try {
    const result = await validatedService.generateAndSaveIdeasWithValidation({
      persona: 'Startup founders, 28-40 tuổi, technical background, muốn scale business',
      industry: 'SaaS / B2B Software',
      numberOfIdeas: 5, // Use fewer ideas for faster testing
      provider: 'gemini',
      model: 'gemini-2.5-flash-exp',
      temperature: 0.7,
      maxValidationRetries: 3,
    });

    console.log('\n✓ SUCCESS! Ideas generated and saved');
    console.log('\nSample idea:');
    console.log('  Title:', result.ideas[0].title);
    console.log('  Description:', result.ideas[0].description);
    console.log('  Rationale:', result.ideas[0].rationale);
    console.log('  Type:', result.ideas[0].contentType);
    console.log('  Platform:', result.ideas[0].targetPlatform);
    console.log('\nMetadata:');
    console.log('  Provider:', result.metadata.provider);
    console.log('  Model:', result.metadata.model);
    console.log('  Total time:', result.metadata.latencyMs + 'ms');
    console.log('  Validation retries:', result.metadata.validationRetries);
    console.log('  Warnings:', result.metadata.validationResult.warnings.length);

    if (result.metadata.validationResult.warnings.length > 0) {
      console.log('\n⚠ Warnings:');
      result.metadata.validationResult.warnings.forEach((warning, index) => {
        console.log(`  ${index + 1}. ${warning}`);
      });
    }

  } catch (error) {
    console.error('\n✗ FAILED:', error instanceof Error ? error.message : String(error));
  }

  console.log('\n');

  // Example 2: Test validation with different provider
  console.log('━'.repeat(80));
  console.log('Example 2: Testing with OpenAI GPT-4o Mini');
  console.log('━'.repeat(80));
  console.log();

  try {
    const result = await validatedService.generateAndSaveIdeasWithValidation({
      persona: 'Young professionals, 25-35 tuổi, busy lifestyle, quan tâm sức khỏe',
      industry: 'Fitness & Wellness',
      numberOfIdeas: 5,
      provider: 'openai',
      model: 'gpt-4o-mini',
      temperature: 0.8,
      maxValidationRetries: 3,
    });

    console.log('\n✓ SUCCESS! Ideas generated with OpenAI');
    console.log('\nAll ideas:');
    result.ideas.forEach((idea, index) => {
      console.log(`\n  ${index + 1}. ${idea.title}`);
      console.log(`     Rationale: ${idea.rationale.substring(0, 80)}...`);
    });

    console.log('\nMetadata:');
    console.log('  Validation retries:', result.metadata.validationRetries);
    console.log('  Total time:', result.metadata.latencyMs + 'ms');
    console.log('  Tokens:', result.metadata.tokensUsed);

  } catch (error) {
    console.error('\n✗ FAILED:', error instanceof Error ? error.message : String(error));
  }

  console.log('\n');

  // Example 3: Test with manual validation
  console.log('━'.repeat(80));
  console.log('Example 3: Manual Validation Test');
  console.log('━'.repeat(80));
  console.log();

  // Import validation functions
  const { validateIdeas, formatValidationErrors } = await import('./prompts/content-ideas-prompt.js');

  // Test valid data
  console.log('Testing VALID data:');
  const validData = [
    {
      title: 'Sample Title',
      description: 'This is a description that is longer than 10 characters',
      rationale: 'This is a rationale explaining why this idea works',
      contentType: 'Blog Post',
      targetPlatform: 'LinkedIn',
      hashtags: ['#tag1', '#tag2'],
      keyPoints: ['Point 1', 'Point 2'],
    },
  ];

  const validResult = validateIdeas(validData as any);
  console.log('  Result:', validResult.isValid ? '✓ PASSED' : '✗ FAILED');
  if (!validResult.isValid) {
    console.log(formatValidationErrors(validResult));
  }
  console.log();

  // Test invalid data (missing rationale)
  console.log('Testing INVALID data (missing rationale):');
  const invalidData = [
    {
      title: 'Sample Title',
      description: 'This is a description',
      // rationale is missing!
      contentType: 'Blog Post',
      targetPlatform: 'LinkedIn',
      hashtags: ['#tag1'],
      keyPoints: ['Point 1'],
    },
  ];

  const invalidResult = validateIdeas(invalidData as any);
  console.log('  Result:', invalidResult.isValid ? '✓ PASSED' : '✗ FAILED');
  if (!invalidResult.isValid) {
    console.log(formatValidationErrors(invalidResult));
  }
  console.log();

  // Test invalid data (title too short)
  console.log('Testing INVALID data (title too short):');
  const shortTitleData = [
    {
      title: 'Hi',  // Too short!
      description: 'This is a description that is long enough',
      rationale: 'This is a rationale explaining why this idea works',
      contentType: 'Blog Post',
      targetPlatform: 'LinkedIn',
      hashtags: ['#tag1'],
      keyPoints: ['Point 1'],
    },
  ];

  const shortTitleResult = validateIdeas(shortTitleData as any);
  console.log('  Result:', shortTitleResult.isValid ? '✓ PASSED' : '✗ FAILED');
  if (!shortTitleResult.isValid) {
    console.log(formatValidationErrors(shortTitleResult));
  }
  console.log();

  // Summary
  console.log('━'.repeat(80));
  console.log('Demo completed!');
  console.log('━'.repeat(80));
  console.log();
  console.log('Key Features Demonstrated:');
  console.log('  ✓ Automatic validation of AI responses');
  console.log('  ✓ Detailed error reporting with field-level errors');
  console.log('  ✓ Automatic retry when validation fails');
  console.log('  ✓ Validation feedback added to retry prompts');
  console.log('  ✓ Required fields: title, description, rationale');
  console.log('  ✓ Field length validation');
  console.log('  ✓ Type checking for all fields');
  console.log();
  console.log('To use in your app:');
  console.log('  import { ValidatedContentIdeasService } from "./services/validated-content-ideas-service.js"');
  console.log('  const service = new ValidatedContentIdeasService(aiService, db);');
  console.log('  const result = await service.generateAndSaveIdeasWithValidation({...});');
  console.log();
}

// Run demo
main().catch((error) => {
  console.error('\n✗ Fatal error:', error);
  process.exit(1);
});
