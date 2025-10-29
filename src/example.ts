import 'dotenv/config';
import { AIService } from './ai-service.js';
import { AIRequestConfig } from './types.js';

/**
 * Example usage of AI Service with multiple providers
 */
async function main() {
  // Initialize AI Service with API keys from environment variables
  const aiService = new AIService({
    openai: process.env.OPENAI_API_KEY,
    gemini: process.env.GEMINI_API_KEY,
    anthropic: process.env.ANTHROPIC_API_KEY,
    deepseek: process.env.DEEPSEEK_API_KEY,
  });

  console.log('='.repeat(80));
  console.log('AI Content Generation Service - Examples');
  console.log('='.repeat(80));
  console.log();

  // Example 1: OpenAI GPT-4o Mini
  try {
    console.log('Example 1: OpenAI GPT-4o Mini');
    console.log('-'.repeat(80));

    const openaiConfig: AIRequestConfig = {
      prompt: 'Viết một đoạn văn ngắn về lợi ích của AI trong giáo dục (3-4 câu).',
      provider: 'openai',
      model: 'gpt-4o-mini',
      temperature: 0.7,
      maxTokens: 500,
      systemPrompt: 'Bạn là một trợ lý viết nội dung chuyên nghiệp.',
      maxRetries: 3,
    };

    const openaiResponse = await aiService.generateContent(openaiConfig);

    console.log('Provider:', openaiResponse.provider);
    console.log('Model:', openaiResponse.model);
    console.log('Latency:', openaiResponse.latencyMs + 'ms');
    console.log('Retries:', openaiResponse.retriesAttempted);
    if (openaiResponse.usage) {
      console.log('Tokens:', openaiResponse.usage.totalTokens);
    }
    console.log('\nContent:');
    console.log(openaiResponse.content);
    console.log();
  } catch (error) {
    console.error('OpenAI Error:', error);
  }

  // Example 2: Google Gemini
  try {
    console.log('\nExample 2: Google Gemini 2.5 Flash Experimental');
    console.log('-'.repeat(80));

    const geminiConfig: AIRequestConfig = {
      prompt: 'Tạo 3 ý tưởng nội dung cho video TikTok về công nghệ.',
      provider: 'gemini',
      model: 'gemini-2.5-flash-exp',
      temperature: 0.9,
      maxTokens: 1000,
      systemPrompt: 'Bạn là chuyên gia sáng tạo nội dung social media.',
      maxRetries: 3,
    };

    const geminiResponse = await aiService.generateContent(geminiConfig);

    console.log('Provider:', geminiResponse.provider);
    console.log('Model:', geminiResponse.model);
    console.log('Latency:', geminiResponse.latencyMs + 'ms');
    console.log('Retries:', geminiResponse.retriesAttempted);
    if (geminiResponse.usage) {
      console.log('Tokens:', geminiResponse.usage.totalTokens);
    }
    console.log('\nContent:');
    console.log(geminiResponse.content);
    console.log();
  } catch (error) {
    console.error('Gemini Error:', error);
  }

  // Example 3: Anthropic Claude
  try {
    console.log('\nExample 3: Anthropic Claude 3.5 Sonnet');
    console.log('-'.repeat(80));

    const anthropicConfig: AIRequestConfig = {
      prompt: 'Viết một email chuyên nghiệp để mời khách hàng tham dự sự kiện ra mắt sản phẩm.',
      provider: 'anthropic',
      model: 'claude-3-5-sonnet-20241022',
      temperature: 0.5,
      maxTokens: 1500,
      systemPrompt: 'Bạn là chuyên gia viết email doanh nghiệp.',
      maxRetries: 3,
    };

    const anthropicResponse = await aiService.generateContent(anthropicConfig);

    console.log('Provider:', anthropicResponse.provider);
    console.log('Model:', anthropicResponse.model);
    console.log('Latency:', anthropicResponse.latencyMs + 'ms');
    console.log('Retries:', anthropicResponse.retriesAttempted);
    if (anthropicResponse.usage) {
      console.log('Tokens:', anthropicResponse.usage.totalTokens);
    }
    console.log('\nContent:');
    console.log(anthropicResponse.content);
    console.log();
  } catch (error) {
    console.error('Anthropic Error:', error);
  }

  // Example 4: Deepseek
  try {
    console.log('\nExample 4: Deepseek Chat');
    console.log('-'.repeat(80));

    const deepseekConfig: AIRequestConfig = {
      prompt: 'Giải thích khái niệm "machine learning" cho người mới bắt đầu trong 2-3 câu.',
      provider: 'deepseek',
      model: 'deepseek-chat',
      temperature: 0.3,
      maxTokens: 500,
      systemPrompt: 'Bạn là giáo viên dạy công nghệ.',
      maxRetries: 3,
    };

    const deepseekResponse = await aiService.generateContent(deepseekConfig);

    console.log('Provider:', deepseekResponse.provider);
    console.log('Model:', deepseekResponse.model);
    console.log('Latency:', deepseekResponse.latencyMs + 'ms');
    console.log('Retries:', deepseekResponse.retriesAttempted);
    if (deepseekResponse.usage) {
      console.log('Tokens:', deepseekResponse.usage.totalTokens);
    }
    console.log('\nContent:');
    console.log(deepseekResponse.content);
    console.log();
  } catch (error) {
    console.error('Deepseek Error:', error);
  }

  // Example 5: Testing retry mechanism with invalid model
  try {
    console.log('\nExample 5: Testing Retry Mechanism (intentional error)');
    console.log('-'.repeat(80));

    const retryConfig: AIRequestConfig = {
      prompt: 'Test retry',
      provider: 'openai',
      model: 'invalid-model-name', // This will fail
      temperature: 0.7,
      maxRetries: 2,
      retryDelay: 500,
    };

    await aiService.generateContent(retryConfig);
  } catch (error) {
    console.log('Expected error occurred (demonstrating retry):');
    if (error instanceof Error) {
      console.log('Error message:', error.message);
    }
    console.log();
  }

  console.log('='.repeat(80));
  console.log('Examples completed!');
  console.log('='.repeat(80));
}

// Run examples
main().catch(console.error);
