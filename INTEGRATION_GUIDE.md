# Integration Guide - Content Ideas Generator

Hướng dẫn tích hợp hệ thống sinh ý tưởng nội dung vào ứng dụng của bạn.

## Tổng quan kiến trúc

```
User Input (Persona + Industry)
        ↓
Frontend Component (React)
        ↓
API Endpoint (Express/Fastify)
        ↓
Content Ideas Service
        ↓
AI Service (OpenAI/Gemini/Claude/Deepseek)
        ↓
Parse & Validate Response
        ↓
Save to Database (PostgreSQL)
        ↓
Return to User
```

## Bước 1: Setup Database

### 1.1. Tạo database và chạy migration

```bash
# Tạo database
createdb content_multiplier

# Chạy migration
psql -d content_multiplier -f database/schema.sql
```

### 1.2. Cấu trúc tables

**content_ideas**: Lưu batch của ideas
- `id`: Primary key
- `persona`: Đối tượng khách hàng
- `industry`: Ngành nghề
- `ai_provider`: Provider đã dùng (openai/gemini/anthropic/deepseek)
- `ai_model`: Model cụ thể
- `ideas`: JSON array chứa tất cả ideas
- `created_at`, `updated_at`: Timestamps

**idea_items**: Lưu từng idea riêng lẻ (normalized)
- `id`: Primary key
- `content_ideas_id`: Foreign key
- `title`: Tiêu đề
- `description`: Mô tả
- `content_type`: Loại nội dung (Blog/Video/Social Post)
- `target_platform`: Platform (Facebook/Instagram/TikTok)
- `hashtags`: Array hashtags
- `priority`: 1-10
- `status`: pending/approved/rejected/published

---

## Bước 2: Setup Backend

### 2.1. Cài đặt dependencies

```bash
npm install
```

Dependencies cần thiết:
- `openai` - OpenAI SDK
- `@anthropic-ai/sdk` - Anthropic SDK
- `@google/generative-ai` - Gemini SDK
- `dotenv` - Environment variables
- `pg` - PostgreSQL client (hoặc database driver của bạn)

### 2.2. Cấu hình environment variables

```bash
cp .env.example .env
```

File `.env`:
```env
# AI API Keys (chỉ cần thêm providers bạn muốn dùng)
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=...
ANTHROPIC_API_KEY=sk-ant-...
DEEPSEEK_API_KEY=...

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/content_multiplier
```

### 2.3. Initialize services

```typescript
import { AIService } from './ai-service.js';
import { ContentIdeasService } from './services/content-ideas-service.js';
import { ContentIdeasAPI } from './api/content-ideas-api.js';
import pg from 'pg';

// Setup database
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

// Setup AI Service
const aiService = new AIService({
  openai: process.env.OPENAI_API_KEY,
  gemini: process.env.GEMINI_API_KEY,
  anthropic: process.env.ANTHROPIC_API_KEY,
  deepseek: process.env.DEEPSEEK_API_KEY,
});

// Setup Content Ideas Service
const contentIdeasService = new ContentIdeasService(aiService, pool);

// Setup API Handler
const apiHandler = new ContentIdeasAPI(contentIdeasService);
```

---

## Bước 3: Setup API Routes

### 3.1. Express.js

```typescript
import express from 'express';
import { setupExpressRoutes } from './api/content-ideas-api.js';

const app = express();
app.use(express.json());

// Setup routes
setupExpressRoutes(app, apiHandler);

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
```

### 3.2. Fastify

```typescript
import Fastify from 'fastify';
import { setupFastifyRoutes } from './api/content-ideas-api.js';

const fastify = Fastify();

// Setup routes
setupFastifyRoutes(fastify, apiHandler);

fastify.listen({ port: 3000 }, (err, address) => {
  if (err) throw err;
  console.log(`Server running on ${address}`);
});
```

### 3.3. Available endpoints

```
POST   /api/content-ideas/generate    - Generate new ideas
GET    /api/content-ideas/:id         - Get ideas by ID
GET    /api/content-ideas/recent      - Get recent ideas
GET    /api/content-ideas/search?q=   - Search ideas
```

---

## Bước 4: Setup Frontend

### 4.1. React Component

Copy component từ `frontend/ContentIdeasGenerator.tsx` vào project của bạn.

```tsx
import ContentIdeasGenerator from './components/ContentIdeasGenerator';

function App() {
  return (
    <div>
      <ContentIdeasGenerator />
    </div>
  );
}
```

### 4.2. Next.js Page

```tsx
// app/content-ideas/page.tsx
import ContentIdeasGenerator from '@/components/ContentIdeasGenerator';

export default function ContentIdeasPage() {
  return <ContentIdeasGenerator />;
}
```

### 4.3. Customization

Component có thể customize qua props (nếu bạn muốn):

```tsx
<ContentIdeasGenerator
  defaultProvider="gemini"
  defaultNumberOfIdeas={10}
  defaultTemperature={0.8}
  onSuccess={(ideas) => console.log('Generated:', ideas)}
  onError={(error) => console.error('Error:', error)}
/>
```

---

## Bước 5: Testing

### 5.1. Test backend trực tiếp

```bash
npm run test-server
```

Hoặc chạy file example:
```bash
tsx src/server-example.ts
```

### 5.2. Test API với curl

```bash
# Generate ideas
curl -X POST http://localhost:3000/api/content-ideas/generate \
  -H "Content-Type: application/json" \
  -d '{
    "persona": "Startup founders, 28-40 tuổi, technical background",
    "industry": "SaaS",
    "numberOfIdeas": 10,
    "provider": "gemini"
  }'

# Get ideas by ID
curl http://localhost:3000/api/content-ideas/1

# Get recent ideas
curl http://localhost:3000/api/content-ideas/recent?limit=10

# Search ideas
curl http://localhost:3000/api/content-ideas/search?q=SaaS
```

### 5.3. Test với Postman/Insomnia

Import collection:

**POST /api/content-ideas/generate**
```json
{
  "persona": "Young professionals, 25-35 tuổi, yêu thích công nghệ",
  "industry": "Công nghệ",
  "numberOfIdeas": 10,
  "provider": "gemini",
  "temperature": 0.8
}
```

Response:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "ideas": [
      {
        "title": "5 công nghệ AI thay đổi cuộc sống hàng ngày",
        "description": "Khám phá 5 ứng dụng AI thực tế...",
        "contentType": "Blog Post",
        "targetPlatform": "Website",
        "hashtags": ["#AI", "#Technology", "#Innovation"],
        "keyPoints": [
          "ChatGPT và AI assistants",
          "Smart home devices",
          "AI trong healthcare"
        ]
      }
    ],
    "metadata": {
      "provider": "gemini",
      "model": "gemini-2.5-flash-exp",
      "latencyMs": 3421,
      "tokensUsed": 1856
    }
  }
}
```

---

## Bước 6: Production Considerations

### 6.1. Error Handling

```typescript
// Add global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});
```

### 6.2. Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 requests per window
  message: 'Too many requests, please try again later'
});

app.use('/api/content-ideas/generate', limiter);
```

### 6.3. Authentication

```typescript
// Add auth middleware
const requireAuth = (req, res, next) => {
  const token = req.headers.authorization;
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  // Verify token...
  next();
};

app.post('/api/content-ideas/generate', requireAuth, async (req, res) => {
  // ...
});
```

### 6.4. Caching

```typescript
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 3600 }); // 1 hour

app.get('/api/content-ideas/recent', async (req, res) => {
  const cacheKey = 'recent-ideas';
  const cached = cache.get(cacheKey);

  if (cached) {
    return res.json(cached);
  }

  const result = await apiHandler.getRecentIdeas(10);
  cache.set(cacheKey, result);

  res.json(result);
});
```

### 6.5. Monitoring

```typescript
// Log requests
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
    timestamp: new Date().toISOString()
  });
  next();
});

// Track metrics
app.post('/api/content-ideas/generate', async (req, res) => {
  const startTime = Date.now();

  try {
    const result = await apiHandler.generateIdeas(req.body);

    // Log success metrics
    console.log('Generation success', {
      duration: Date.now() - startTime,
      provider: req.body.provider,
      ideasCount: result.data?.ideas.length
    });

    res.json(result);
  } catch (error) {
    // Log error metrics
    console.error('Generation failed', {
      duration: Date.now() - startTime,
      error: error.message
    });
    throw error;
  }
});
```

---

## Bước 7: Optimization Tips

### 7.1. Provider Selection Strategy

```typescript
// Cost-optimized: Dùng Gemini (free)
provider: 'gemini',
model: 'gemini-2.5-flash-exp'

// Speed-optimized: Dùng GPT-4o Mini
provider: 'openai',
model: 'gpt-4o-mini'

// Quality-optimized: Dùng Claude
provider: 'anthropic',
model: 'claude-3-5-sonnet-20241022'
```

### 7.2. Batch Processing

```typescript
// Generate for multiple personas at once
async function generateBatch(requests: Array<{persona: string, industry: string}>) {
  return Promise.all(
    requests.map(req => apiHandler.generateIdeas(req))
  );
}
```

### 7.3. Background Jobs

```typescript
import Bull from 'bull';

const queue = new Bull('content-ideas');

// Add job
queue.add({
  persona: '...',
  industry: '...'
});

// Process job
queue.process(async (job) => {
  return await apiHandler.generateIdeas(job.data);
});
```

---

## Troubleshooting

### Issue: "Failed to parse AI response"

**Solution**: Tăng `maxTokens` hoặc giảm `numberOfIdeas`

```typescript
{
  numberOfIdeas: 5,  // Giảm từ 10 xuống 5
  maxTokens: 4000    // Tăng lên nếu cần
}
```

### Issue: Rate limit errors

**Solution**: Thêm retry với exponential backoff (đã có sẵn trong AIService)

```typescript
{
  maxRetries: 5,      // Tăng số retries
  retryDelay: 2000    // Tăng delay
}
```

### Issue: Database connection errors

**Solution**: Check connection pool settings

```typescript
const pool = new pg.Pool({
  max: 20,           // Max connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

---

## Example Use Cases

### 1. Social Media Manager Tool

```typescript
// Generate ideas for multiple platforms
const platforms = ['Facebook', 'Instagram', 'TikTok', 'LinkedIn'];

for (const platform of platforms) {
  await apiHandler.generateIdeas({
    persona: 'Young professionals',
    industry: 'Tech Startups',
    numberOfIdeas: 10,
    provider: 'gemini'  // Fast & free
  });
}
```

### 2. Content Calendar Automation

```typescript
// Generate ideas for the whole month
const weeks = 4;
const ideasPerWeek = 7;

for (let week = 0; week < weeks; week++) {
  await apiHandler.generateIdeas({
    persona: user.targetAudience,
    industry: user.industry,
    numberOfIdeas: ideasPerWeek,
    provider: 'openai',
    model: 'gpt-4o-mini'
  });
}
```

### 3. A/B Testing Ideas

```typescript
// Generate variations with different temperatures
const temperatures = [0.5, 0.7, 0.9];

const results = await Promise.all(
  temperatures.map(temp =>
    apiHandler.generateIdeas({
      persona: '...',
      industry: '...',
      temperature: temp
    })
  )
);
```

---

## Support & Resources

- [API Documentation](./API_DOCS.md)
- [Quick Start Guide](./QUICK_START.md)
- [Main README](./README.md)

## Chi phí ước tính

**10,000 ý tưởng/tháng** (1000 requests × 10 ideas):

| Provider | Chi phí/tháng | Khuyến nghị |
|----------|---------------|-------------|
| Gemini 2.5 Flash | **FREE** | ⭐⭐⭐⭐⭐ Best choice |
| GPT-4o Mini | ~$12 | ⭐⭐⭐⭐⭐ Excellent value |
| Deepseek | ~$5 | ⭐⭐⭐⭐ Good value |
| Claude Sonnet | ~$240 | ⭐⭐⭐ Premium |

**Recommendation**: Dùng Gemini cho development/testing, GPT-4o Mini cho production!
