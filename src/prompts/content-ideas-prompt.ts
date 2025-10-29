/**
 * Prompt template for generating content ideas
 */

export interface ContentIdeaGenerationParams {
  persona: string;
  industry: string;
  numberOfIdeas?: number;
}

export interface GeneratedIdea {
  title: string;
  description: string;
  rationale: string;
  contentType: string;
  targetPlatform: string;
  hashtags: string[];
  keyPoints: string[];
}

/**
 * Generate system prompt for content idea generation
 */
export function getSystemPrompt(): string {
  return `Bạn là một chuyên gia Content Marketing và Social Media Strategy với hơn 10 năm kinh nghiệm.
Nhiệm vụ của bạn là tạo ra các ý tưởng nội dung sáng tạo, phù hợp với đối tượng khách hàng và ngành nghề cụ thể.

Các ý tưởng của bạn phải:
- Thực tế và có thể thực hiện được
- Phù hợp với trend hiện tại
- Tạo được engagement cao
- Có giá trị thực sự cho audience
- Đa dạng về format và platform

QUAN TRỌNG: Bạn PHẢI trả về kết quả dưới dạng JSON array hợp lệ, KHÔNG có markdown code blocks, KHÔNG có text giải thích thêm.`;
}

/**
 * Generate user prompt for content idea generation
 */
export function getUserPrompt(params: ContentIdeaGenerationParams): string {
  const { persona, industry, numberOfIdeas = 10 } = params;

  return `Hãy tạo ${numberOfIdeas} ý tưởng nội dung cho:

**Đối tượng khách hàng (Persona):** ${persona}
**Ngành nghề (Industry):** ${industry}

Trả về JSON array với format sau (KHÔNG có markdown, KHÔNG có \`\`\`json):

[
  {
    "title": "Tiêu đề ý tưởng ngắn gọn và thu hút",
    "description": "Mô tả chi tiết nội dung (2-3 câu)",
    "rationale": "Lý do tại sao ý tưởng này phù hợp với persona và industry (2-3 câu)",
    "contentType": "Blog Post/Video/Infographic/Social Post/Story/Reel/etc",
    "targetPlatform": "Facebook/Instagram/TikTok/LinkedIn/YouTube/Website/etc",
    "hashtags": ["#hashtag1", "#hashtag2", "#hashtag3"],
    "keyPoints": ["Điểm nổi bật 1", "Điểm nổi bật 2", "Điểm nổi bật 3"]
  }
]

Yêu cầu:
1. Đa dạng về content type và platform
2. Hashtags phù hợp với từng platform
3. Key points cụ thể và actionable
4. Phù hợp với persona và industry
5. PHẢI trả về ĐÚNG ${numberOfIdeas} ý tưởng

Chỉ trả về JSON array, không thêm bất kỳ text nào khác.`;
}

/**
 * Parse AI response to structured ideas
 */
export function parseIdeasFromResponse(response: string): GeneratedIdea[] {
  try {
    // Remove markdown code blocks if present
    let cleaned = response.trim();

    // Remove ```json and ``` if present
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/```\s*$/, '');

    // Try to find JSON array in the response
    const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      cleaned = jsonMatch[0];
    }

    const ideas = JSON.parse(cleaned);

    if (!Array.isArray(ideas)) {
      throw new Error('Response is not an array');
    }

    return ideas.map((idea: any) => ({
      title: idea.title || '',
      description: idea.description || '',
      rationale: idea.rationale || '',
      contentType: idea.contentType || 'Social Post',
      targetPlatform: idea.targetPlatform || 'Facebook',
      hashtags: Array.isArray(idea.hashtags) ? idea.hashtags : [],
      keyPoints: Array.isArray(idea.keyPoints) ? idea.keyPoints : [],
    }));
  } catch (error) {
    console.error('Failed to parse ideas from response:', error);
    console.error('Raw response:', response);
    throw new Error(`Failed to parse AI response: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Validation error details
 */
export interface ValidationError {
  field: string;
  message: string;
  ideaIndex: number;
}

/**
 * Validation result
 */
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: string[];
}

/**
 * Validate a single idea with detailed error reporting
 */
export function validateSingleIdea(idea: any, index: number): ValidationError[] {
  const errors: ValidationError[] = [];

  // Required field: title
  if (!idea.title || typeof idea.title !== 'string') {
    errors.push({
      field: 'title',
      message: 'Title is required and must be a non-empty string',
      ideaIndex: index,
    });
  } else if (idea.title.trim().length < 5) {
    errors.push({
      field: 'title',
      message: 'Title must be at least 5 characters long',
      ideaIndex: index,
    });
  } else if (idea.title.length > 200) {
    errors.push({
      field: 'title',
      message: 'Title must not exceed 200 characters',
      ideaIndex: index,
    });
  }

  // Required field: description
  if (!idea.description || typeof idea.description !== 'string') {
    errors.push({
      field: 'description',
      message: 'Description is required and must be a non-empty string',
      ideaIndex: index,
    });
  } else if (idea.description.trim().length < 10) {
    errors.push({
      field: 'description',
      message: 'Description must be at least 10 characters long',
      ideaIndex: index,
    });
  } else if (idea.description.length > 1000) {
    errors.push({
      field: 'description',
      message: 'Description must not exceed 1000 characters',
      ideaIndex: index,
    });
  }

  // Required field: rationale
  if (!idea.rationale || typeof idea.rationale !== 'string') {
    errors.push({
      field: 'rationale',
      message: 'Rationale is required and must be a non-empty string',
      ideaIndex: index,
    });
  } else if (idea.rationale.trim().length < 10) {
    errors.push({
      field: 'rationale',
      message: 'Rationale must be at least 10 characters long',
      ideaIndex: index,
    });
  } else if (idea.rationale.length > 1000) {
    errors.push({
      field: 'rationale',
      message: 'Rationale must not exceed 1000 characters',
      ideaIndex: index,
    });
  }

  // Optional but validated if present: contentType
  if (idea.contentType && typeof idea.contentType !== 'string') {
    errors.push({
      field: 'contentType',
      message: 'Content type must be a string',
      ideaIndex: index,
    });
  }

  // Optional but validated if present: targetPlatform
  if (idea.targetPlatform && typeof idea.targetPlatform !== 'string') {
    errors.push({
      field: 'targetPlatform',
      message: 'Target platform must be a string',
      ideaIndex: index,
    });
  }

  // Optional but validated if present: hashtags
  if (idea.hashtags && !Array.isArray(idea.hashtags)) {
    errors.push({
      field: 'hashtags',
      message: 'Hashtags must be an array',
      ideaIndex: index,
    });
  } else if (idea.hashtags && Array.isArray(idea.hashtags)) {
    if (idea.hashtags.some((tag: any) => typeof tag !== 'string')) {
      errors.push({
        field: 'hashtags',
        message: 'All hashtags must be strings',
        ideaIndex: index,
      });
    }
  }

  // Optional but validated if present: keyPoints
  if (idea.keyPoints && !Array.isArray(idea.keyPoints)) {
    errors.push({
      field: 'keyPoints',
      message: 'Key points must be an array',
      ideaIndex: index,
    });
  } else if (idea.keyPoints && Array.isArray(idea.keyPoints)) {
    if (idea.keyPoints.some((point: any) => typeof point !== 'string')) {
      errors.push({
        field: 'keyPoints',
        message: 'All key points must be strings',
        ideaIndex: index,
      });
    }
  }

  return errors;
}

/**
 * Validate generated ideas with comprehensive error reporting
 */
export function validateIdeas(ideas: GeneratedIdea[]): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];

  // Check if ideas is an array
  if (!Array.isArray(ideas)) {
    return {
      isValid: false,
      errors: [{
        field: 'root',
        message: 'Response is not an array',
        ideaIndex: -1,
      }],
      warnings: [],
    };
  }

  // Check if array is empty
  if (ideas.length === 0) {
    return {
      isValid: false,
      errors: [{
        field: 'root',
        message: 'No ideas generated',
        ideaIndex: -1,
      }],
      warnings: [],
    };
  }

  // Validate each idea
  ideas.forEach((idea, index) => {
    const ideaErrors = validateSingleIdea(idea, index);
    errors.push(...ideaErrors);
  });

  // Add warnings for missing optional fields
  ideas.forEach((idea, index) => {
    if (!idea.contentType || idea.contentType.trim().length === 0) {
      warnings.push(`Idea ${index + 1}: Content type is missing`);
    }
    if (!idea.targetPlatform || idea.targetPlatform.trim().length === 0) {
      warnings.push(`Idea ${index + 1}: Target platform is missing`);
    }
    if (!idea.hashtags || idea.hashtags.length === 0) {
      warnings.push(`Idea ${index + 1}: No hashtags provided`);
    }
    if (!idea.keyPoints || idea.keyPoints.length === 0) {
      warnings.push(`Idea ${index + 1}: No key points provided`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Format validation errors for logging
 */
export function formatValidationErrors(result: ValidationResult): string {
  if (result.isValid) {
    return 'Validation passed';
  }

  let output = `Validation failed with ${result.errors.length} error(s):\n`;

  result.errors.forEach((error, index) => {
    output += `  ${index + 1}. Idea #${error.ideaIndex + 1} - ${error.field}: ${error.message}\n`;
  });

  if (result.warnings.length > 0) {
    output += `\nWarnings (${result.warnings.length}):\n`;
    result.warnings.forEach((warning, index) => {
      output += `  ${index + 1}. ${warning}\n`;
    });
  }

  return output;
}
