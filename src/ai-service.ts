import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  AIProvider,
  AIRequestConfig,
  AIResponse,
  AIGenerationError,
  AIApiKeys,
} from './types.js';

/**
 * Multi-provider AI content generation service
 * Supports OpenAI, Gemini, Anthropic, and Deepseek with automatic retry logic
 */
export class AIService {
  private openaiClient?: OpenAI;
  private anthropicClient?: Anthropic;
  private geminiClient?: GoogleGenerativeAI;
  private deepseekClient?: OpenAI; // Deepseek uses OpenAI-compatible API

  constructor(private apiKeys: AIApiKeys) {
    this.initializeClients();
  }

  /**
   * Initialize AI provider clients
   */
  private initializeClients(): void {
    if (this.apiKeys.openai) {
      this.openaiClient = new OpenAI({
        apiKey: this.apiKeys.openai,
      });
    }

    if (this.apiKeys.anthropic) {
      this.anthropicClient = new Anthropic({
        apiKey: this.apiKeys.anthropic,
      });
    }

    if (this.apiKeys.gemini) {
      this.geminiClient = new GoogleGenerativeAI(this.apiKeys.gemini);
    }

    if (this.apiKeys.deepseek) {
      this.deepseekClient = new OpenAI({
        apiKey: this.apiKeys.deepseek,
        baseURL: 'https://api.deepseek.com/v1',
      });
    }
  }

  /**
   * Generate content using specified AI provider with automatic retry
   */
  async generateContent(config: AIRequestConfig): Promise<AIResponse> {
    const {
      prompt,
      provider,
      model,
      temperature = 0.7,
      maxTokens = 2000,
      systemPrompt,
      maxRetries = 3,
      retryDelay = 1000,
    } = config;

    let retriesAttempted = 0;
    const startTime = Date.now();

    // Validate provider and client
    this.validateProvider(provider);

    // Retry loop
    while (retriesAttempted < maxRetries) {
      try {
        let response: AIResponse;

        // Call appropriate provider
        switch (provider) {
          case 'openai':
            response = await this.callOpenAI(
              prompt,
              model,
              temperature,
              maxTokens,
              systemPrompt
            );
            break;
          case 'gemini':
            response = await this.callGemini(
              prompt,
              model,
              temperature,
              maxTokens,
              systemPrompt
            );
            break;
          case 'anthropic':
            response = await this.callAnthropic(
              prompt,
              model,
              temperature,
              maxTokens,
              systemPrompt
            );
            break;
          case 'deepseek':
            response = await this.callDeepseek(
              prompt,
              model,
              temperature,
              maxTokens,
              systemPrompt
            );
            break;
          default:
            throw new AIGenerationError(
              `Unknown provider: ${provider}`,
              provider
            );
        }

        // Calculate latency and add metadata
        response.latencyMs = Date.now() - startTime;
        response.retriesAttempted = retriesAttempted;

        return response;
      } catch (error) {
        retriesAttempted++;

        console.error(
          `[AIService] Attempt ${retriesAttempted}/${maxRetries} failed for ${provider}:`,
          error instanceof Error ? error.message : String(error)
        );

        // If this was the last retry, throw the error
        if (retriesAttempted >= maxRetries) {
          throw new AIGenerationError(
            `Failed after ${maxRetries} retries: ${error instanceof Error ? error.message : String(error)}`,
            provider,
            error
          );
        }

        // Wait before retrying (exponential backoff)
        await this.sleep(retryDelay * Math.pow(2, retriesAttempted - 1));
      }
    }

    // This should never be reached due to the throw in the catch block
    throw new AIGenerationError(
      'Unexpected error in retry logic',
      provider
    );
  }

  /**
   * Call OpenAI API
   */
  private async callOpenAI(
    prompt: string,
    model: string,
    temperature: number,
    maxTokens: number,
    systemPrompt?: string
  ): Promise<AIResponse> {
    if (!this.openaiClient) {
      throw new AIGenerationError(
        'OpenAI client not initialized. Please provide API key.',
        'openai'
      );
    }

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }

    messages.push({ role: 'user', content: prompt });

    const completion = await this.openaiClient.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    });

    const content = completion.choices[0]?.message?.content || '';

    return {
      content,
      provider: 'openai',
      model,
      usage: completion.usage
        ? {
            promptTokens: completion.usage.prompt_tokens,
            completionTokens: completion.usage.completion_tokens,
            totalTokens: completion.usage.total_tokens,
          }
        : undefined,
      latencyMs: 0, // Will be set by caller
      retriesAttempted: 0, // Will be set by caller
    };
  }

  /**
   * Call Gemini API
   */
  private async callGemini(
    prompt: string,
    model: string,
    temperature: number,
    maxTokens: number,
    systemPrompt?: string
  ): Promise<AIResponse> {
    if (!this.geminiClient) {
      throw new AIGenerationError(
        'Gemini client not initialized. Please provide API key.',
        'gemini'
      );
    }

    const genModel = this.geminiClient.getGenerativeModel({
      model,
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens,
      },
      systemInstruction: systemPrompt,
    });

    const result = await genModel.generateContent(prompt);
    const response = result.response;
    const content = response.text();

    // Extract token usage if available
    const usage = response.usageMetadata
      ? {
          promptTokens: response.usageMetadata.promptTokenCount || 0,
          completionTokens: response.usageMetadata.candidatesTokenCount || 0,
          totalTokens: response.usageMetadata.totalTokenCount || 0,
        }
      : undefined;

    return {
      content,
      provider: 'gemini',
      model,
      usage,
      latencyMs: 0,
      retriesAttempted: 0,
    };
  }

  /**
   * Call Anthropic API
   */
  private async callAnthropic(
    prompt: string,
    model: string,
    temperature: number,
    maxTokens: number,
    systemPrompt?: string
  ): Promise<AIResponse> {
    if (!this.anthropicClient) {
      throw new AIGenerationError(
        'Anthropic client not initialized. Please provide API key.',
        'anthropic'
      );
    }

    const message = await this.anthropicClient.messages.create({
      model,
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content =
      message.content[0]?.type === 'text' ? message.content[0].text : '';

    return {
      content,
      provider: 'anthropic',
      model,
      usage: {
        promptTokens: message.usage.input_tokens,
        completionTokens: message.usage.output_tokens,
        totalTokens: message.usage.input_tokens + message.usage.output_tokens,
      },
      latencyMs: 0,
      retriesAttempted: 0,
    };
  }

  /**
   * Call Deepseek API (OpenAI-compatible)
   */
  private async callDeepseek(
    prompt: string,
    model: string,
    temperature: number,
    maxTokens: number,
    systemPrompt?: string
  ): Promise<AIResponse> {
    if (!this.deepseekClient) {
      throw new AIGenerationError(
        'Deepseek client not initialized. Please provide API key.',
        'deepseek'
      );
    }

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }

    messages.push({ role: 'user', content: prompt });

    const completion = await this.deepseekClient.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    });

    const content = completion.choices[0]?.message?.content || '';

    return {
      content,
      provider: 'deepseek',
      model,
      usage: completion.usage
        ? {
            promptTokens: completion.usage.prompt_tokens,
            completionTokens: completion.usage.completion_tokens,
            totalTokens: completion.usage.total_tokens,
          }
        : undefined,
      latencyMs: 0,
      retriesAttempted: 0,
    };
  }

  /**
   * Validate that the provider has been initialized
   */
  private validateProvider(provider: AIProvider): void {
    switch (provider) {
      case 'openai':
        if (!this.openaiClient) {
          throw new AIGenerationError(
            'OpenAI API key not provided',
            provider
          );
        }
        break;
      case 'gemini':
        if (!this.geminiClient) {
          throw new AIGenerationError(
            'Gemini API key not provided',
            provider
          );
        }
        break;
      case 'anthropic':
        if (!this.anthropicClient) {
          throw new AIGenerationError(
            'Anthropic API key not provided',
            provider
          );
        }
        break;
      case 'deepseek':
        if (!this.deepseekClient) {
          throw new AIGenerationError(
            'Deepseek API key not provided',
            provider
          );
        }
        break;
    }
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
