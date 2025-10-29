# Quick Start Guide

## Recommended Models (2025)

### Lựa chọn nhanh theo nhu cầu:

#### 1. Nhanh & Rẻ nhất (Production Ready)
```typescript
// OpenAI GPT-4o Mini - Best bang for buck
{
  provider: 'openai',
  model: 'gpt-4o-mini',
  temperature: 0.7
}

// Gemini 2.5 Flash - Cực nhanh, miễn phí tier cao
{
  provider: 'gemini',
  model: 'gemini-2.5-flash-exp',
  temperature: 0.7
}
```

**Khi nào dùng**:
- Content generation hàng loạt
- Chatbot responses
- Text summarization
- SEO content
- Social media posts

**Chi phí**:
- GPT-4o Mini: ~$0.15/$0.60 per 1M tokens (input/output)
- Gemini 2.5 Flash: Miễn phí (có giới hạn)

---

#### 2. Cân bằng Chất lượng & Tốc độ
```typescript
// Claude 3.5 Sonnet - Best for long-form content
{
  provider: 'anthropic',
  model: 'claude-3-5-sonnet-20241022',
  temperature: 0.7
}

// Gemini 2.0 Flash - Multimodal support
{
  provider: 'gemini',
  model: 'gemini-2.0-flash-exp',
  temperature: 0.7
}
```

**Khi nào dùng**:
- Blog posts chất lượng cao
- Technical writing
- Creative content
- Long-form articles (Claude có 200K context)

**Chi phí**:
- Claude 3.5 Sonnet: ~$3/$15 per 1M tokens
- Gemini 2.0 Flash: Miễn phí tier

---

#### 3. Chất lượng tối đa (Premium)
```typescript
// Claude 3 Opus - Best overall quality
{
  provider: 'anthropic',
  model: 'claude-3-opus-20240229',
  temperature: 0.7
}

// GPT-4 - Reliable & consistent
{
  provider: 'openai',
  model: 'gpt-4',
  temperature: 0.7
}
```

**Khi nào dùng**:
- Research papers
- Legal documents
- Complex analysis
- High-stakes content

**Chi phí**:
- Claude Opus: ~$15/$75 per 1M tokens (đắt nhất)
- GPT-4: ~$30/$60 per 1M tokens

---

#### 4. Code Generation
```typescript
// Deepseek Coder - Best for code
{
  provider: 'deepseek',
  model: 'deepseek-coder',
  temperature: 0.3  // Lower temp for code
}

// GPT-4o Mini - Fast & accurate
{
  provider: 'openai',
  model: 'gpt-4o-mini',
  temperature: 0.3
}
```

**Khi nào dùng**:
- Code completion
- Bug fixing
- Code explanation
- Unit test generation

**Chi phí**:
- Deepseek Coder: ~$0.14/$0.28 per 1M tokens
- GPT-4o Mini: ~$0.15/$0.60 per 1M tokens

---

## So sánh nhanh

| Model | Tốc độ | Chi phí | Chất lượng | Use Case |
|-------|--------|---------|------------|----------|
| **GPT-4o Mini** | ⚡⚡⚡⚡⚡ | $ | ⭐⭐⭐⭐ | General purpose, fast |
| **Gemini 2.5 Flash** | ⚡⚡⚡⚡⚡ | FREE | ⭐⭐⭐⭐ | Bulk content, multimodal |
| **Claude 3.5 Sonnet** | ⚡⚡⚡⚡ | $$ | ⭐⭐⭐⭐⭐ | Long-form, creative |
| **Deepseek Coder** | ⚡⚡⚡⚡ | $ | ⭐⭐⭐⭐ | Code only |
| **GPT-4 Turbo** | ⚡⚡⚡ | $$ | ⭐⭐⭐⭐ | Balanced |
| **Claude 3 Opus** | ⚡⚡ | $$$$ | ⭐⭐⭐⭐⭐ | Premium quality |

---

## Example: Production Setup

```typescript
import { AIService } from './ai-service.js';

const aiService = new AIService({
  openai: process.env.OPENAI_API_KEY,
  gemini: process.env.GEMINI_API_KEY,
  anthropic: process.env.ANTHROPIC_API_KEY,
  deepseek: process.env.DEEPSEEK_API_KEY,
});

// Strategy 1: Fast bulk generation
async function generateBulkContent(prompts: string[]) {
  return Promise.all(
    prompts.map(prompt =>
      aiService.generateContent({
        prompt,
        provider: 'gemini',
        model: 'gemini-2.5-flash-exp',
        temperature: 0.8,
        maxRetries: 3,
      })
    )
  );
}

// Strategy 2: High-quality with fallback
async function generatePremiumContent(prompt: string) {
  try {
    // Try Claude first (best quality)
    return await aiService.generateContent({
      prompt,
      provider: 'anthropic',
      model: 'claude-3-5-sonnet-20241022',
      temperature: 0.7,
      maxRetries: 2,
    });
  } catch (error) {
    // Fallback to GPT-4o Mini (cheaper)
    console.log('Falling back to GPT-4o Mini');
    return await aiService.generateContent({
      prompt,
      provider: 'openai',
      model: 'gpt-4o-mini',
      temperature: 0.7,
      maxRetries: 3,
    });
  }
}

// Strategy 3: Cost-optimized
async function generateCostOptimized(prompt: string) {
  // Use GPT-4o Mini for best price/performance
  return aiService.generateContent({
    prompt,
    provider: 'openai',
    model: 'gpt-4o-mini',
    temperature: 0.7,
    maxTokens: 2000,
    maxRetries: 3,
  });
}
```

---

## Temperature Guide

```typescript
// Creative writing (blog, social media)
temperature: 0.8 - 1.0

// General content (articles, descriptions)
temperature: 0.6 - 0.8

// Technical/factual (documentation, analysis)
temperature: 0.3 - 0.5

// Code generation
temperature: 0.2 - 0.4

// Translation/formatting
temperature: 0.0 - 0.2
```

---

## Lời khuyên từ thực tế

### 1. Khi nào dùng Gemini 2.5 Flash?
- Content hàng loạt (>100 requests/ngày)
- Prototype/testing
- Budget hạn chế
- Cần multimodal (text + images)

### 2. Khi nào dùng GPT-4o Mini?
- Production apps với OpenAI ecosystem
- Cần consistency cao
- Đã quen với OpenAI API
- Tích hợp function calling

### 3. Khi nào dùng Claude?
- Long-form content (>2000 words)
- Creative writing chất lượng cao
- Cần context window lớn (200K tokens)
- Content có yêu cầu nuance cao

### 4. Khi nào dùng Deepseek?
- Chỉ code generation
- Budget thấp cho code tasks
- Cần code quality tốt với giá rẻ

---

## ROI Calculator

Giả sử generate 10,000 articles (500 tokens input, 1500 tokens output mỗi bài):

| Model | Chi phí | Tốc độ | ROI |
|-------|---------|--------|-----|
| Gemini 2.5 Flash | **~$0** | Nhanh nhất | ⭐⭐⭐⭐⭐ |
| GPT-4o Mini | **~$12** | Rất nhanh | ⭐⭐⭐⭐⭐ |
| Deepseek Chat | **~$5** | Nhanh | ⭐⭐⭐⭐ |
| Claude Sonnet | **~$240** | Trung bình | ⭐⭐⭐ |
| Claude Opus | **~$1,200** | Chậm | ⭐⭐ |

**Recommendation**: Dùng Gemini 2.5 Flash hoặc GPT-4o Mini cho production!

---

## Error Handling Best Practice

```typescript
async function robustGenerate(prompt: string) {
  const providers: Array<{ provider: AIProvider; model: string }> = [
    { provider: 'gemini', model: 'gemini-2.5-flash-exp' },
    { provider: 'openai', model: 'gpt-4o-mini' },
    { provider: 'deepseek', model: 'deepseek-chat' },
  ];

  for (const config of providers) {
    try {
      return await aiService.generateContent({
        prompt,
        ...config,
        temperature: 0.7,
        maxRetries: 2,
      });
    } catch (error) {
      console.error(`${config.provider} failed, trying next...`);
      continue;
    }
  }

  throw new Error('All providers failed');
}
```
