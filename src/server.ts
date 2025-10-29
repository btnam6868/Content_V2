/**
 * Simple Express server for the Content Ideas Generator
 * Serves both API endpoints and static frontend
 */

import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// Mock database
const mockDatabase = {
  ideas: [] as any[],
  currentId: 1,
};

// API Routes
app.post('/api/content-ideas/generate', async (req, res) => {
  try {
    const { persona, industry, numberOfIdeas = 10, provider = 'gemini' } = req.body;

    console.log('📝 Generating ideas for:', { persona, industry, numberOfIdeas, provider });

    // Simulate AI generation with mock data
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate AI thinking

    const ideas = Array.from({ length: numberOfIdeas }, (_, i) => ({
      title: `Ý tưởng ${i + 1}: ${generateTitle(industry)}`,
      description: `Đây là mô tả chi tiết cho ý tưởng số ${i + 1} về ${industry}. Content này phù hợp với ${persona} và cung cấp giá trị thực tế.`,
      rationale: `Ý tưởng này phù hợp vì ${persona} thường quan tâm đến ${industry}. Nó giải quyết được pain point và tạo engagement cao.`,
      contentType: getRandomContentType(),
      targetPlatform: getRandomPlatform(),
      hashtags: generateHashtags(industry),
      keyPoints: [
        `Điểm nổi bật 1 về ${industry}`,
        `Điểm nổi bật 2 cho ${persona}`,
        `Điểm nổi bật 3 để tạo engagement`
      ],
    }));

    const id = mockDatabase.currentId++;
    mockDatabase.ideas.push({
      id,
      persona,
      industry,
      ideas,
      provider,
      createdAt: new Date(),
    });

    console.log('✅ Generated', ideas.length, 'ideas (ID:', id + ')');

    res.json({
      success: true,
      data: {
        id,
        ideas,
        metadata: {
          provider,
          model: provider === 'gemini' ? 'gemini-2.5-flash-exp' : 'gpt-4o-mini',
          latencyMs: 2000,
          tokensUsed: 1500,
        },
      },
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

app.get('/api/content-ideas/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const item = mockDatabase.ideas.find(item => item.id === id);

  if (item) {
    res.json({
      success: true,
      data: item,
    });
  } else {
    res.json({
      success: false,
      error: 'Ideas not found',
    });
  }
});

app.get('/api/content-ideas/recent', (req, res) => {
  const limit = parseInt(req.query.limit as string) || 10;
  const recent = mockDatabase.ideas.slice(-limit).reverse();

  res.json({
    success: true,
    data: recent,
  });
});

// Serve frontend - catch all route must be last
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Helper functions
function generateTitle(industry: string): string {
  const templates = [
    `5 Strategies to Grow Your ${industry} Business`,
    `Top 10 Trends in ${industry} for 2025`,
    `How to Scale Your ${industry} Startup`,
    `${industry} Success: A Complete Guide`,
    `Mastering ${industry}: Tips from Experts`,
  ];
  return templates[Math.floor(Math.random() * templates.length)];
}

function getRandomContentType(): string {
  const types = ['Blog Post', 'Video Tutorial', 'Infographic', 'Social Post', 'Case Study', 'Guide'];
  return types[Math.floor(Math.random() * types.length)];
}

function getRandomPlatform(): string {
  const platforms = ['LinkedIn', 'Facebook', 'Instagram', 'TikTok', 'YouTube', 'Twitter', 'Medium'];
  return platforms[Math.floor(Math.random() * platforms.length)];
}

function generateHashtags(industry: string): string[] {
  return [
    `#${industry.replace(/\s+/g, '')}`,
    '#Business',
    '#Marketing',
    '#Growth',
    '#Success',
  ];
}

// Start server
app.listen(PORT, () => {
  console.log('\n');
  console.log('╔' + '═'.repeat(78) + '╗');
  console.log('║' + ' '.repeat(20) + 'CONTENT IDEAS GENERATOR' + ' '.repeat(34) + '║');
  console.log('║' + ' '.repeat(32) + 'SERVER RUNNING' + ' '.repeat(31) + '║');
  console.log('╚' + '═'.repeat(78) + '╝');
  console.log('\n');
  console.log('🚀 Server started successfully!');
  console.log('📍 URL: http://localhost:' + PORT);
  console.log('📁 Frontend: http://localhost:' + PORT);
  console.log('🔌 API: http://localhost:' + PORT + '/api/content-ideas/generate');
  console.log('\n');
  console.log('Press Ctrl+C to stop the server');
  console.log('\n');
});
