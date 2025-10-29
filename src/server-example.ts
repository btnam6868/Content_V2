/**
 * Complete server example with Content Ideas API
 * This demonstrates how to set up the entire system
 */

import 'dotenv/config';
import { AIService } from './ai-service.js';
import { ContentIdeasService } from './services/content-ideas-service.js';
import { ContentIdeasAPI } from './api/content-ideas-api.js';

// Mock database client for demo purposes
// Replace with your actual database (pg, mysql2, etc.)
class MockDatabaseClient {
  private storage: Map<number, any> = new Map();
  private currentId = 1;

  async query(sql: string, params: any[]): Promise<any> {
    console.log('SQL:', sql);
    console.log('Params:', params);

    // Mock INSERT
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

    // Mock INSERT INTO idea_items
    if (sql.includes('INSERT INTO idea_items')) {
      return { rows: [] };
    }

    // Mock SELECT by ID
    if (sql.includes('WHERE id = $1')) {
      const id = params[0];
      const data = this.storage.get(id);
      return { rows: data ? [data] : [] };
    }

    // Mock SELECT recent
    if (sql.includes('ORDER BY created_at DESC')) {
      const allItems = Array.from(this.storage.values());
      const limit = params[0] || 10;
      return {
        rows: allItems.slice(0, limit).map(item => ({
          ...item,
          ideas_count: item.ideas.length,
        })),
      };
    }

    return { rows: [] };
  }
}

/**
 * Main server setup
 */
async function main() {
  console.log('='.repeat(80));
  console.log('Content Ideas Generator - Server Example');
  console.log('='.repeat(80));
  console.log();

  // Initialize AI Service
  const aiService = new AIService({
    openai: process.env.OPENAI_API_KEY,
    gemini: process.env.GEMINI_API_KEY,
    anthropic: process.env.ANTHROPIC_API_KEY,
    deepseek: process.env.DEEPSEEK_API_KEY,
  });

  // Initialize Database (use mock for demo)
  const db = new MockDatabaseClient();

  // Initialize Content Ideas Service
  const contentIdeasService = new ContentIdeasService(aiService, db);

  // Initialize API Handler
  const apiHandler = new ContentIdeasAPI(contentIdeasService);

  console.log('✓ Services initialized successfully');
  console.log();

  // Example 1: Generate and save content ideas
  console.log('Example 1: Generating content ideas for "Startup Founders" in "SaaS"');
  console.log('-'.repeat(80));

  try {
    const result = await apiHandler.generateIdeas({
      persona: 'Startup founders, 28-40 tuổi, technical background, muốn scale business',
      industry: 'SaaS / B2B Software',
      numberOfIdeas: 10,
      provider: 'gemini',
      temperature: 0.8,
    });

    if (result.success && result.data) {
      console.log('✓ Generated successfully!');
      console.log('  ID:', result.data.id);
      console.log('  Ideas count:', result.data.ideas.length);
      console.log('  Provider:', result.data.metadata.provider);
      console.log('  Model:', result.data.metadata.model);
      console.log('  Latency:', result.data.metadata.latencyMs + 'ms');
      console.log();

      // Display first 3 ideas
      console.log('First 3 ideas:');
      result.data.ideas.slice(0, 3).forEach((idea, index) => {
        console.log();
        console.log(`  ${index + 1}. ${idea.title}`);
        console.log(`     ${idea.description}`);
        console.log(`     Type: ${idea.contentType} | Platform: ${idea.targetPlatform}`);
        console.log(`     Hashtags: ${idea.hashtags.join(', ')}`);
      });
      console.log();
    } else {
      console.error('✗ Failed:', result.error);
    }
  } catch (error) {
    console.error('✗ Error:', error);
  }

  console.log();
  console.log('='.repeat(80));

  // Example 2: Generate ideas for different industry
  console.log('Example 2: Generating content ideas for "Young Professionals" in "Fitness"');
  console.log('-'.repeat(80));

  try {
    const result = await apiHandler.generateIdeas({
      persona: 'Young professionals, 25-35 tuổi, bận rộn, muốn healthy lifestyle',
      industry: 'Fitness & Wellness',
      numberOfIdeas: 8,
      provider: 'openai',
      model: 'gpt-4o-mini',
      temperature: 0.7,
    });

    if (result.success && result.data) {
      console.log('✓ Generated successfully!');
      console.log('  ID:', result.data.id);
      console.log('  Ideas count:', result.data.ideas.length);
      console.log('  Provider:', result.data.metadata.provider);
      console.log('  Model:', result.data.metadata.model);
      console.log('  Latency:', result.data.metadata.latencyMs + 'ms');
      console.log();

      // Display all idea titles
      console.log('All ideas:');
      result.data.ideas.forEach((idea, index) => {
        console.log(`  ${index + 1}. ${idea.title} (${idea.contentType} - ${idea.targetPlatform})`);
      });
      console.log();
    } else {
      console.error('✗ Failed:', result.error);
    }
  } catch (error) {
    console.error('✗ Error:', error);
  }

  console.log();
  console.log('='.repeat(80));

  // Example 3: Get recent ideas
  console.log('Example 3: Fetching recent ideas');
  console.log('-'.repeat(80));

  try {
    const result = await apiHandler.getRecentIdeas(10);

    if (result.success && result.data) {
      console.log(`✓ Found ${result.data.length} recent idea sets`);
      console.log();

      result.data.forEach((item: any) => {
        console.log(`  ID ${item.id}: ${item.persona} (${item.industry})`);
        console.log(`    ${item.ideasCount} ideas | ${item.provider}/${item.model}`);
        console.log(`    Created: ${new Date(item.createdAt).toLocaleString()}`);
        console.log();
      });
    } else {
      console.error('✗ Failed:', result.error);
    }
  } catch (error) {
    console.error('✗ Error:', error);
  }

  console.log('='.repeat(80));
  console.log('Server example completed!');
  console.log();
  console.log('To integrate with Express/Fastify, use:');
  console.log('  import { setupExpressRoutes } from "./api/content-ideas-api.js"');
  console.log('  setupExpressRoutes(app, apiHandler);');
  console.log('='.repeat(80));
}

// Run the example
main().catch(console.error);
