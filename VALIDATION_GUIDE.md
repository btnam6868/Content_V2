# Validation & Retry Guide

Hướng dẫn chi tiết về hệ thống validation và automatic retry khi AI trả về dữ liệu không đúng định dạng.

## Tổng quan

Hệ thống validation đảm bảo rằng mỗi ý tưởng nội dung từ AI đều có đầy đủ thông tin theo đúng format:

### Required Fields (bắt buộc)

1. **title** (string)
   - Tiêu đề ý tưởng
   - Độ dài: 5-200 ký tự
   - Ví dụ: "5 Mistakes That Kill SaaS Startups"

2. **description** (string)
   - Mô tả chi tiết nội dung
   - Độ dài: 10-1000 ký tự
   - Ví dụ: "Phân tích 5 lỗi phổ biến nhất mà startup SaaS thường mắc phải trong 2 năm đầu..."

3. **rationale** (string) - **MỚI!**
   - Lý do tại sao ý tưởng này phù hợp với persona và industry
   - Độ dài: 10-1000 ký tự
   - Ví dụ: "Startup founders cần tránh những sai lầm này để tiết kiệm thời gian và tiền bạc. Nội dung này giải quyết pain point của họ về scaling business."

### Optional Fields (tùy chọn)

4. **contentType** (string) - Loại nội dung
5. **targetPlatform** (string) - Platform đăng
6. **hashtags** (string[]) - Danh sách hashtags
7. **keyPoints** (string[]) - Các điểm nổi bật

---

## Validation Process

```
AI generates response
        ↓
Parse JSON
        ↓
Validate each idea
        ↓
Check required fields ──→ Missing or invalid? ──→ RETRY với feedback
        ↓                                              ↓
Check field lengths                                    ↓
        ↓                                              ↓
Check data types                                       ↓
        ↓                                              ↓
All valid? ────────────────────────────────────────→ SUCCESS
```

---

## Validation Rules

### 1. Title Validation

```typescript
// ✓ VALID
title: "5 Mistakes That Kill SaaS Startups"
title: "How to Scale Your Business in 2025"

// ✗ INVALID
title: ""                    // Empty
title: "Hi"                  // Too short (< 5 chars)
title: "A".repeat(201)       // Too long (> 200 chars)
title: 123                   // Not a string
```

### 2. Description Validation

```typescript
// ✓ VALID
description: "This is a comprehensive guide covering..."

// ✗ INVALID
description: ""              // Empty
description: "Too short"     // < 10 chars
description: "A".repeat(1001) // > 1000 chars
description: null            // Not a string
```

### 3. Rationale Validation

```typescript
// ✓ VALID
rationale: "This idea resonates with startup founders because it addresses their key pain point of scaling efficiently while maintaining product quality."

// ✗ INVALID
rationale: ""                // Empty
rationale: "Good idea"       // Too short (< 10 chars)
rationale: undefined         // Missing
rationale: "A".repeat(1001)  // Too long
```

### 4. Arrays Validation

```typescript
// ✓ VALID
hashtags: ["#SaaS", "#Startup", "#Growth"]
keyPoints: ["Point 1", "Point 2", "Point 3"]

// ✗ INVALID
hashtags: "not an array"
hashtags: [123, 456]         // Must be strings
keyPoints: null
```

---

## Automatic Retry Logic

Khi validation fail, hệ thống tự động:

1. **Phát hiện lỗi** - Xác định field nào bị sai
2. **Tạo feedback** - Tạo message chi tiết về lỗi
3. **Retry với feedback** - Gửi lại prompt với thông tin lỗi
4. **Exponential backoff** - Đợi 1s, 2s, 4s giữa các lần retry

### Retry Flow

```
Attempt 1: Generate ideas
           ↓
           Validation fails (missing rationale)
           ↓
           Wait 1 second
           ↓
Attempt 2: Regenerate with feedback
           "⚠️ PREVIOUS ATTEMPT HAD ERRORS:
            - Idea #1: rationale is missing
            - Idea #2: title too short"
           ↓
           Validation fails (title too short)
           ↓
           Wait 2 seconds
           ↓
Attempt 3: Regenerate with feedback
           ↓
           Validation PASSES ✓
           ↓
           Return ideas
```

---

## Usage

### Basic Usage

```typescript
import { ValidatedContentIdeasService } from './services/validated-content-ideas-service.js';
import { AIService } from './ai-service.js';

const aiService = new AIService({
  gemini: process.env.GEMINI_API_KEY,
});

const service = new ValidatedContentIdeasService(aiService, dbClient);

// Generate with automatic validation & retry
const result = await service.generateAndSaveIdeasWithValidation({
  persona: 'Startup founders, technical background',
  industry: 'SaaS',
  numberOfIdeas: 10,
  provider: 'gemini',
  maxValidationRetries: 3,  // Retry tối đa 3 lần
});

console.log('Ideas:', result.ideas);
console.log('Validation retries:', result.metadata.validationRetries);
```

### Advanced Usage with Error Handling

```typescript
try {
  const result = await service.generateAndSaveIdeasWithValidation({
    persona: 'Young professionals',
    industry: 'Fitness',
    numberOfIdeas: 10,
    provider: 'openai',
    model: 'gpt-4o-mini',
    temperature: 0.8,
    maxValidationRetries: 5,  // Tăng số retries nếu cần
  });

  // Check validation result
  if (result.metadata.validationResult.warnings.length > 0) {
    console.warn('Generated with warnings:');
    result.metadata.validationResult.warnings.forEach(w => console.warn(w));
  }

  // All ideas are valid
  result.ideas.forEach(idea => {
    console.log('Title:', idea.title);
    console.log('Rationale:', idea.rationale);
  });

} catch (error) {
  if (error.message.includes('Validation failed')) {
    console.error('AI could not generate valid ideas after retries');
    // Handle validation failure
  } else {
    console.error('Other error:', error);
  }
}
```

### Manual Validation

```typescript
import { validateIdeas, formatValidationErrors } from './prompts/content-ideas-prompt.js';

// Validate manually
const ideas = [...]; // Your ideas array

const validationResult = validateIdeas(ideas);

if (!validationResult.isValid) {
  console.error('Validation failed!');
  console.error(formatValidationErrors(validationResult));

  // Access specific errors
  validationResult.errors.forEach(error => {
    console.error(`Idea #${error.ideaIndex + 1}: ${error.field} - ${error.message}`);
  });
} else {
  console.log('All ideas are valid!');

  // Check warnings
  if (validationResult.warnings.length > 0) {
    console.warn('Warnings:', validationResult.warnings);
  }
}
```

---

## Validation Result Structure

```typescript
interface ValidationResult {
  isValid: boolean;           // Overall validation status
  errors: ValidationError[];  // Array of errors
  warnings: string[];         // Array of warnings
}

interface ValidationError {
  field: string;             // Field name (e.g., "title", "rationale")
  message: string;           // Error message
  ideaIndex: number;         // Which idea (0-based index)
}
```

### Example Validation Result

```typescript
{
  isValid: false,
  errors: [
    {
      field: "title",
      message: "Title must be at least 5 characters long",
      ideaIndex: 0
    },
    {
      field: "rationale",
      message: "Rationale is required and must be a non-empty string",
      ideaIndex: 1
    }
  ],
  warnings: [
    "Idea 1: No hashtags provided",
    "Idea 3: Content type is missing"
  ]
}
```

---

## Error Messages

### Common Validation Errors

| Error | Cause | Fix |
|-------|-------|-----|
| "Title is required" | Missing title field | AI must include title |
| "Title must be at least 5 characters" | Title too short | Make title longer |
| "Description must be at least 10 characters" | Description too short | Add more detail |
| "Rationale is required" | Missing rationale | AI must explain WHY this idea fits |
| "Rationale must be at least 10 characters" | Rationale too short | Provide detailed reasoning |
| "Hashtags must be an array" | Wrong data type | Use array format |
| "All hashtags must be strings" | Non-string in array | Convert to strings |

---

## Testing Validation

### Run the validation demo

```bash
npm run test-validation
```

Output:
```
╔══════════════════════════════════════════════════════════════════════════════╗
║                    VALIDATION & RETRY DEMO                                   ║
╚══════════════════════════════════════════════════════════════════════════════╝

Example 1: Normal Generation with Validation
────────────────────────────────────────────────────────────────────────────────

Attempt 1/4
────────────────────────────────────────────────────────────────────────────────
Calling AI service...
AI response received in 3421ms
Tokens used: 1856
Parsing response...
Parsed 5 ideas
Validating ideas...
✓ Validation PASSED

✓ SUCCESS! Ideas generated and saved

Sample idea:
  Title: 5 Mistakes That Kill SaaS Startups
  Description: Phân tích 5 lỗi phổ biến nhất...
  Rationale: Startup founders thường mắc những lỗi này...
  Type: Blog Post
  Platform: LinkedIn

Metadata:
  Provider: gemini
  Model: gemini-2.5-flash-exp
  Total time: 3421ms
  Validation retries: 0
  Warnings: 0
```

### Test individual validation

```typescript
import { validateIdeas } from './prompts/content-ideas-prompt.js';

// Test case 1: Valid data
const valid = validateIdeas([{
  title: "Valid Title Here",
  description: "A description that is long enough to pass validation",
  rationale: "This idea works because it addresses a real need",
  contentType: "Blog Post",
  targetPlatform: "LinkedIn",
  hashtags: ["#test"],
  keyPoints: ["Point 1"]
}]);

console.log(valid.isValid); // true

// Test case 2: Missing rationale
const invalid = validateIdeas([{
  title: "Valid Title Here",
  description: "A description that is long enough to pass validation",
  // rationale is missing!
  contentType: "Blog Post",
  targetPlatform: "LinkedIn",
  hashtags: ["#test"],
  keyPoints: ["Point 1"]
}]);

console.log(invalid.isValid); // false
console.log(invalid.errors); // Array with error details
```

---

## Configuration

### Adjust retry behavior

```typescript
const result = await service.generateAndSaveIdeasWithValidation({
  persona: '...',
  industry: '...',
  maxValidationRetries: 5,    // Số lần retry tối đa (default: 3)
});
```

### Adjust validation strictness

Edit [src/prompts/content-ideas-prompt.ts](src/prompts/content-ideas-prompt.ts):

```typescript
// Make title length more strict
if (idea.title.trim().length < 10) {  // Changed from 5 to 10
  errors.push({
    field: 'title',
    message: 'Title must be at least 10 characters long',
    ideaIndex: index,
  });
}

// Add custom validation
if (idea.description && !idea.description.includes('customer')) {
  warnings.push(`Idea ${index + 1}: Description should mention customers`);
}
```

---

## Best Practices

### 1. Always use ValidatedContentIdeasService

```typescript
// ✓ GOOD - With validation
import { ValidatedContentIdeasService } from './services/validated-content-ideas-service.js';
const service = new ValidatedContentIdeasService(aiService, db);

// ✗ BAD - Without validation
import { ContentIdeasService } from './services/content-ideas-service.js';
const service = new ContentIdeasService(aiService, db);
```

### 2. Set appropriate retry limit

```typescript
// For production (strict)
maxValidationRetries: 3

// For testing (more lenient)
maxValidationRetries: 5

// For demo (very lenient)
maxValidationRetries: 10
```

### 3. Handle validation warnings

```typescript
if (result.metadata.validationResult.warnings.length > 0) {
  // Log to monitoring system
  logger.warn('Ideas generated with warnings', {
    warnings: result.metadata.validationResult.warnings
  });

  // Or notify user
  showWarningToast('Some ideas may be incomplete');
}
```

### 4. Monitor validation metrics

```typescript
// Track validation success rate
const metrics = {
  totalGenerations: 0,
  successfulGenerations: 0,
  validationRetries: 0,
  validationFailures: 0,
};

try {
  const result = await service.generateAndSaveIdeasWithValidation({...});
  metrics.totalGenerations++;
  metrics.successfulGenerations++;
  metrics.validationRetries += result.metadata.validationRetries;
} catch (error) {
  metrics.totalGenerations++;
  metrics.validationFailures++;
}

console.log('Success rate:', metrics.successfulGenerations / metrics.totalGenerations);
console.log('Avg retries:', metrics.validationRetries / metrics.successfulGenerations);
```

---

## Troubleshooting

### Issue: Validation always fails after max retries

**Symptoms**: AI keeps generating invalid data

**Solutions**:

1. Check if AI provider understands Vietnamese prompts
```typescript
// Try English prompts instead
provider: 'openai',  // Better English understanding
model: 'gpt-4o-mini'
```

2. Increase temperature for more creativity
```typescript
temperature: 0.9  // Higher = more varied output
```

3. Reduce number of ideas
```typescript
numberOfIdeas: 5  // Fewer ideas = less chance of errors
```

4. Use a different provider
```typescript
// Try different providers
provider: 'anthropic',  // Claude is good at following formats
model: 'claude-3-5-sonnet-20241022'
```

### Issue: Validation passes but ideas are low quality

**Symptoms**: Ideas are valid but not useful

**Solutions**:

1. Add quality validation rules
```typescript
// In validateSingleIdea function
if (idea.description.length < 50) {
  warnings.push(`Idea ${index + 1}: Description seems too short for quality content`);
}

if (idea.keyPoints.length < 3) {
  warnings.push(`Idea ${index + 1}: Should have at least 3 key points`);
}
```

2. Improve prompts
```typescript
// Add quality requirements to prompt
const systemPrompt = `...
Additional requirements:
- Each idea must be actionable and specific
- Descriptions must provide clear value propositions
- Rationales must explain the psychological/business reasoning
`;
```

### Issue: Rationale field is too generic

**Symptoms**: Rationale is valid but not insightful

**Solutions**:

1. Add specific validation for rationale quality
```typescript
if (idea.rationale && idea.rationale.length < 50) {
  warnings.push(`Idea ${index + 1}: Rationale should be more detailed (< 50 chars)`);
}

// Check if rationale mentions persona or industry
if (idea.rationale && !idea.rationale.toLowerCase().includes('persona') &&
    !idea.rationale.toLowerCase().includes(params.industry.toLowerCase())) {
  warnings.push(`Idea ${index + 1}: Rationale should reference persona or industry`);
}
```

2. Update prompt to request better rationales
```typescript
"rationale": "WHY this specific idea works for THIS persona in THIS industry. Include psychological insights, market trends, or pain points addressed. Be specific, not generic."
```

---

## Summary

✅ **What we built:**
- Comprehensive validation for all fields
- Automatic retry with intelligent feedback
- Detailed error reporting
- Field-level validation with custom rules
- Support for required and optional fields

✅ **Key benefits:**
- No more invalid data in database
- Automatic recovery from AI errors
- Clear error messages for debugging
- Flexible and extensible validation rules

✅ **Usage:**
```typescript
const service = new ValidatedContentIdeasService(aiService, db);
const result = await service.generateAndSaveIdeasWithValidation({
  persona: '...',
  industry: '...',
  numberOfIdeas: 10,
  maxValidationRetries: 3,
});
```

✅ **Testing:**
```bash
npm run test-validation
```

---

## Related Files

- [src/prompts/content-ideas-prompt.ts](src/prompts/content-ideas-prompt.ts) - Validation logic
- [src/services/validated-content-ideas-service.ts](src/services/validated-content-ideas-service.ts) - Service with retry
- [src/validation-demo.ts](src/validation-demo.ts) - Demo script
- [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) - Integration guide
- [CONTENT_IDEAS_FEATURE.md](CONTENT_IDEAS_FEATURE.md) - Feature overview
