/**
 * AI Provider types
 */
export type AIProvider = 'openai' | 'gemini' | 'anthropic' | 'deepseek';

/**
 * Configuration for AI request
 */
export interface AIRequestConfig {
  /** The prompt/instruction to send to the AI */
  prompt: string;

  /** AI provider to use */
  provider: AIProvider;

  /** Model name (e.g., 'gpt-4', 'claude-3-5-sonnet-20241022', 'gemini-2.0-flash-exp') */
  model: string;

  /** Temperature controls randomness (0.0 = deterministic, 2.0 = very creative) */
  temperature?: number;

  /** Maximum tokens to generate in the response */
  maxTokens?: number;

  /** System prompt to set context/behavior */
  systemPrompt?: string;

  /** Maximum number of retry attempts on failure */
  maxRetries?: number;

  /** Delay between retries in milliseconds */
  retryDelay?: number;
}

/**
 * Response from AI generation
 */
export interface AIResponse {
  /** Generated content from the AI */
  content: string;

  /** Provider that generated the response */
  provider: AIProvider;

  /** Model that generated the response */
  model: string;

  /** Token usage information */
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };

  /** Time taken for the request in milliseconds */
  latencyMs: number;

  /** Number of retries attempted */
  retriesAttempted: number;
}

/**
 * Error thrown when AI generation fails
 */
export class AIGenerationError extends Error {
  constructor(
    message: string,
    public provider: AIProvider,
    public originalError?: unknown
  ) {
    super(message);
    this.name = 'AIGenerationError';
  }
}

/**
 * API Keys configuration
 */
export interface AIApiKeys {
  openai?: string;
  gemini?: string;
  anthropic?: string;
  deepseek?: string;
}
