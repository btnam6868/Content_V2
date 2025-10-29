# AI Content Generation Service

Service đa nền tảng để tạo nội dung AI với hỗ trợ nhiều providers: OpenAI, Google Gemini, Anthropic Claude, và Deepseek.

## Tính năng

- **Đa nền tảng AI**: Hỗ trợ 4 providers phổ biến
  - OpenAI (GPT-4, GPT-3.5, v.v.)
  - Google Gemini (Gemini Pro, Flash, v.v.)
  - Anthropic (Claude 3.5 Sonnet, Claude 3 Opus, v.v.)
  - Deepseek (Deepseek Chat, Deepseek Coder)

- **Retry tự động**: Tự động thử lại khi gặp lỗi (mặc định 3 lần)
  - Exponential backoff để tránh rate limiting
  - Có thể cấu hình số lần retry và delay

- **Theo dõi performance**:
  - Đo latency cho mỗi request
  - Tracking token usage
  - Số lần retry đã thực hiện

- **Type-safe**: Viết hoàn toàn bằng TypeScript với đầy đủ type definitions

- **Linh hoạt**: Điều chỉnh được
  - Temperature (độ sáng tạo)
  - Max tokens (độ dài output)
  - System prompt (ngữ cảnh)
  - Model cụ thể cho từng provider

## Cài đặt

```bash
# Clone repository
git clone <repository-url>
cd ai-content-generator

# Cài đặt dependencies
npm install
```

## Cấu hình

1. Copy file `.env.example` thành `.env`:
```bash
cp .env.example .env
```

2. Thêm API keys vào file `.env`:
```env
OPENAI_API_KEY=sk-your-openai-api-key
GEMINI_API_KEY=your-gemini-api-key
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key
DEEPSEEK_API_KEY=your-deepseek-api-key
```

Bạn chỉ cần thêm API key cho các provider mà bạn muốn sử dụng.

## Sử dụng

### Ví dụ cơ bản

```typescript
import { AIService } from './ai-service.js';

// Khởi tạo service với API keys
const aiService = new AIService({
  openai: process.env.OPENAI_API_KEY,
  gemini: process.env.GEMINI_API_KEY,
  anthropic: process.env.ANTHROPIC_API_KEY,
  deepseek: process.env.DEEPSEEK_API_KEY,
});

// Tạo nội dung
const response = await aiService.generateContent({
  prompt: 'Viết một đoạn văn về lợi ích của AI',
  provider: 'openai',
  model: 'gpt-4-turbo-preview',
  temperature: 0.7,
  maxTokens: 1000,
  systemPrompt: 'Bạn là một trợ lý viết nội dung chuyên nghiệp.',
  maxRetries: 3,
});

console.log(response.content);
```

### Các provider được hỗ trợ

#### 1. OpenAI
```typescript
const response = await aiService.generateContent({
  prompt: 'Your prompt here',
  provider: 'openai',
  model: 'gpt-4-turbo-preview', // hoặc 'gpt-3.5-turbo', 'gpt-4', v.v.
  temperature: 0.7,
});
```

Models phổ biến:
- `gpt-4o-mini` - GPT-4o Mini (rất nhanh, rất rẻ, hiệu suất cao)
- `gpt-4-turbo-preview` - GPT-4 Turbo (nhanh, rẻ)
- `gpt-4` - GPT-4 gốc
- `gpt-3.5-turbo` - GPT-3.5

#### 2. Google Gemini
```typescript
const response = await aiService.generateContent({
  prompt: 'Your prompt here',
  provider: 'gemini',
  model: 'gemini-2.5-flash-exp', // hoặc 'gemini-2.0-flash-exp', 'gemini-pro'
  temperature: 0.8,
});
```

Models phổ biến:
- `gemini-2.5-flash-exp` - Gemini 2.5 Flash Experimental (mới nhất, nhanh nhất)
- `gemini-2.0-flash-exp` - Gemini 2.0 Flash (nhanh)
- `gemini-pro` - Gemini Pro
- `gemini-1.5-pro` - Gemini 1.5 Pro

#### 3. Anthropic Claude
```typescript
const response = await aiService.generateContent({
  prompt: 'Your prompt here',
  provider: 'anthropic',
  model: 'claude-3-5-sonnet-20241022', // hoặc 'claude-3-opus-20240229'
  temperature: 0.5,
});
```

Models phổ biến:
- `claude-3-5-sonnet-20241022` - Claude 3.5 Sonnet (mới nhất)
- `claude-3-opus-20240229` - Claude 3 Opus (mạnh nhất)
- `claude-3-sonnet-20240229` - Claude 3 Sonnet

#### 4. Deepseek
```typescript
const response = await aiService.generateContent({
  prompt: 'Your prompt here',
  provider: 'deepseek',
  model: 'deepseek-chat', // hoặc 'deepseek-coder'
  temperature: 0.6,
});
```

Models phổ biến:
- `deepseek-chat` - Chat general
- `deepseek-coder` - Chuyên về code

### Tham số cấu hình

```typescript
interface AIRequestConfig {
  prompt: string;              // Prompt/yêu cầu gửi đến AI (BẮT BUỘC)
  provider: AIProvider;        // Provider: 'openai' | 'gemini' | 'anthropic' | 'deepseek' (BẮT BUỘC)
  model: string;              // Tên model cụ thể (BẮT BUỘC)
  temperature?: number;       // Độ sáng tạo 0.0-2.0 (mặc định: 0.7)
  maxTokens?: number;         // Số tokens tối đa (mặc định: 2000)
  systemPrompt?: string;      // System prompt để set context
  maxRetries?: number;        // Số lần retry tối đa (mặc định: 3)
  retryDelay?: number;        // Delay giữa các retry (ms) (mặc định: 1000)
}
```

### Response structure

```typescript
interface AIResponse {
  content: string;           // Nội dung được tạo ra
  provider: AIProvider;      // Provider đã sử dụng
  model: string;            // Model đã sử dụng
  usage?: {                 // Thông tin token usage
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  latencyMs: number;        // Thời gian xử lý (ms)
  retriesAttempted: number; // Số lần retry đã thực hiện
}
```

## Chạy ví dụ

```bash
# Chạy file example với tất cả providers
npm test

# Hoặc chạy trực tiếp
npm run dev
```

## Xử lý lỗi

Service tự động retry khi gặp lỗi với exponential backoff:

```typescript
try {
  const response = await aiService.generateContent({
    prompt: 'Your prompt',
    provider: 'openai',
    model: 'gpt-4',
    maxRetries: 3,      // Thử tối đa 3 lần
    retryDelay: 1000,   // Delay 1s, 2s, 4s cho mỗi lần retry
  });
} catch (error) {
  if (error instanceof AIGenerationError) {
    console.error('Provider:', error.provider);
    console.error('Message:', error.message);
    console.error('Original error:', error.originalError);
  }
}
```

## Best Practices

1. **Temperature settings**:
   - `0.0-0.3`: Deterministic, chính xác (code, phân tích)
   - `0.4-0.7`: Cân bằng (nội dung general)
   - `0.8-1.0`: Sáng tạo (brainstorming, creative writing)
   - `1.1-2.0`: Rất sáng tạo (experimental)

2. **System prompts**: Luôn set system prompt để đảm bảo output đúng format và tone mong muốn

3. **Model selection**:
   - **Fast + cheap**: GPT-4o Mini, Gemini 2.5 Flash, GPT-3.5 Turbo
   - **Balanced**: GPT-4 Turbo, Claude Sonnet, Gemini 2.0 Flash
   - **Quality**: Claude Opus, GPT-4
   - **Code**: Deepseek Coder, GPT-4o Mini

4. **Error handling**: Luôn wrap calls trong try-catch và handle `AIGenerationError`

5. **Rate limiting**: Sử dụng retry mechanism và điều chỉnh `retryDelay` phù hợp với rate limits của provider

## Scripts

```bash
npm run dev      # Chạy development mode
npm run build    # Build TypeScript sang JavaScript
npm start        # Chạy production build
npm test         # Chạy file example
```

## Yêu cầu hệ thống

- Node.js >= 18
- TypeScript >= 5.0
- npm hoặc yarn hoặc pnpm

## License

MIT

## Hỗ trợ

Nếu gặp vấn đề, vui lòng:
1. Check API keys trong file `.env`
2. Verify rate limits của provider
3. Check network connectivity
4. Review error messages trong console
