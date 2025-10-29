/**
 * Simple validation test without requiring API keys
 * Tests the validation logic directly
 */

import {
  validateIdeas,
  formatValidationErrors,
  validateSingleIdea,
  type GeneratedIdea,
} from './prompts/content-ideas-prompt.js';

console.log('\n');
console.log('╔' + '═'.repeat(78) + '╗');
console.log('║' + ' '.repeat(25) + 'VALIDATION TEST' + ' '.repeat(38) + '║');
console.log('╚' + '═'.repeat(78) + '╝');
console.log('\n');

// Test Case 1: VALID idea with all required fields
console.log('━'.repeat(80));
console.log('Test 1: VALID idea (all fields correct)');
console.log('━'.repeat(80));

const validIdea: GeneratedIdea = {
  title: '5 Mistakes That Kill SaaS Startups',
  description: 'Phân tích 5 lỗi phổ biến nhất mà startup SaaS thường mắc phải trong 2 năm đầu, kèm case studies thực tế và giải pháp cụ thể.',
  rationale: 'Startup founders thường gặp phải những vấn đề này khi scale business. Nội dung này giải quyết pain point về growth strategy và giúp họ tránh sai lầm tốn kém.',
  contentType: 'Blog Post',
  targetPlatform: 'LinkedIn',
  hashtags: ['#SaaS', '#Startup', '#Growth'],
  keyPoints: ['Premature scaling', 'Poor product-market fit', 'Wrong pricing strategy'],
};

const validResult = validateIdeas([validIdea]);

console.log('Input:');
console.log('  title:', validIdea.title);
console.log('  description:', validIdea.description.substring(0, 50) + '...');
console.log('  rationale:', validIdea.rationale.substring(0, 50) + '...');
console.log('  contentType:', validIdea.contentType);
console.log('  targetPlatform:', validIdea.targetPlatform);
console.log();

console.log('Result:', validResult.isValid ? '✓ PASSED' : '✗ FAILED');
if (!validResult.isValid) {
  console.log(formatValidationErrors(validResult));
} else {
  console.log('  All fields valid!');
  if (validResult.warnings.length > 0) {
    console.log('  Warnings:', validResult.warnings.length);
  }
}
console.log();

// Test Case 2: INVALID - Missing rationale
console.log('━'.repeat(80));
console.log('Test 2: INVALID - Missing rationale');
console.log('━'.repeat(80));

const missingRationale = {
  title: 'Good Title Here',
  description: 'This is a good description that is long enough for validation',
  // rationale is MISSING!
  contentType: 'Blog Post',
  targetPlatform: 'Facebook',
  hashtags: ['#test'],
  keyPoints: ['Point 1', 'Point 2'],
};

const missingResult = validateIdeas([missingRationale as any]);

console.log('Input:');
console.log('  title:', missingRationale.title);
console.log('  description:', missingRationale.description);
console.log('  rationale:', '❌ MISSING');
console.log();

console.log('Result:', missingResult.isValid ? '✓ PASSED' : '✗ FAILED');
if (!missingResult.isValid) {
  console.log(formatValidationErrors(missingResult));
}
console.log();

// Test Case 3: INVALID - Title too short
console.log('━'.repeat(80));
console.log('Test 3: INVALID - Title too short');
console.log('━'.repeat(80));

const shortTitle = {
  title: 'Hi',  // Only 2 characters!
  description: 'This is a good description that is long enough for validation',
  rationale: 'This is a good rationale explaining why this idea works',
  contentType: 'Video',
  targetPlatform: 'YouTube',
  hashtags: ['#video'],
  keyPoints: ['Point 1'],
};

const shortResult = validateIdeas([shortTitle as any]);

console.log('Input:');
console.log('  title:', `"${shortTitle.title}" ❌ (only ${shortTitle.title.length} chars, need 5+)`);
console.log('  description:', shortTitle.description.substring(0, 50) + '...');
console.log('  rationale:', shortTitle.rationale.substring(0, 50) + '...');
console.log();

console.log('Result:', shortResult.isValid ? '✓ PASSED' : '✗ FAILED');
if (!shortResult.isValid) {
  console.log(formatValidationErrors(shortResult));
}
console.log();

// Test Case 4: INVALID - Description too short
console.log('━'.repeat(80));
console.log('Test 4: INVALID - Description too short');
console.log('━'.repeat(80));

const shortDesc = {
  title: 'Good Title Here',
  description: 'Too short',  // Only 9 characters, need 10+
  rationale: 'This is a good rationale explaining why this idea works',
  contentType: 'Social Post',
  targetPlatform: 'Instagram',
};

const shortDescResult = validateIdeas([shortDesc as any]);

console.log('Input:');
console.log('  title:', shortDesc.title);
console.log('  description:', `"${shortDesc.description}" ❌ (only ${shortDesc.description.length} chars, need 10+)`);
console.log('  rationale:', shortDesc.rationale.substring(0, 50) + '...');
console.log();

console.log('Result:', shortDescResult.isValid ? '✓ PASSED' : '✗ FAILED');
if (!shortDescResult.isValid) {
  console.log(formatValidationErrors(shortDescResult));
}
console.log();

// Test Case 5: INVALID - Rationale too short
console.log('━'.repeat(80));
console.log('Test 5: INVALID - Rationale too short');
console.log('━'.repeat(80));

const shortRationale = {
  title: 'Good Title Here',
  description: 'This is a good description that is long enough',
  rationale: 'Too short',  // Only 9 characters
  contentType: 'Infographic',
  targetPlatform: 'Pinterest',
};

const shortRationaleResult = validateIdeas([shortRationale as any]);

console.log('Input:');
console.log('  title:', shortRationale.title);
console.log('  description:', shortRationale.description);
console.log('  rationale:', `"${shortRationale.rationale}" ❌ (only ${shortRationale.rationale.length} chars, need 10+)`);
console.log();

console.log('Result:', shortRationaleResult.isValid ? '✓ PASSED' : '✗ FAILED');
if (!shortRationaleResult.isValid) {
  console.log(formatValidationErrors(shortRationaleResult));
}
console.log();

// Test Case 6: Multiple errors
console.log('━'.repeat(80));
console.log('Test 6: INVALID - Multiple errors in one idea');
console.log('━'.repeat(80));

const multipleErrors = {
  title: 'Hi',  // Too short
  description: 'Short',  // Too short
  // rationale missing!
  contentType: 'Post',
};

const multipleResult = validateIdeas([multipleErrors as any]);

console.log('Input:');
console.log('  title:', `"${multipleErrors.title}" ❌ (too short)`);
console.log('  description:', `"${multipleErrors.description}" ❌ (too short)`);
console.log('  rationale:', '❌ MISSING');
console.log();

console.log('Result:', multipleResult.isValid ? '✓ PASSED' : '✗ FAILED');
if (!multipleResult.isValid) {
  console.log(formatValidationErrors(multipleResult));
}
console.log();

// Test Case 7: Multiple ideas with mixed results
console.log('━'.repeat(80));
console.log('Test 7: Multiple ideas - some valid, some invalid');
console.log('━'.repeat(80));

const mixedIdeas = [
  {
    title: 'Valid Idea Title',
    description: 'This is a valid description with enough content',
    rationale: 'This is a valid rationale explaining the why',
    contentType: 'Blog',
    targetPlatform: 'Medium',
  },
  {
    title: 'Bad',  // Too short!
    description: 'Another valid description here',
    rationale: 'Valid rationale for this idea',
    contentType: 'Video',
  },
  {
    title: 'Another Valid Title',
    description: 'Valid description',
    // rationale missing!
    contentType: 'Post',
  },
];

const mixedResult = validateIdeas(mixedIdeas as any);

console.log('Input: 3 ideas');
console.log('  Idea 1: Valid');
console.log('  Idea 2: Title too short');
console.log('  Idea 3: Missing rationale');
console.log();

console.log('Result:', mixedResult.isValid ? '✓ PASSED' : '✗ FAILED');
if (!mixedResult.isValid) {
  console.log(formatValidationErrors(mixedResult));
}
console.log();

// Summary
console.log('━'.repeat(80));
console.log('SUMMARY');
console.log('━'.repeat(80));
console.log();

const testResults = [
  { name: 'Test 1: Valid idea', passed: validResult.isValid },
  { name: 'Test 2: Missing rationale', passed: !missingResult.isValid },
  { name: 'Test 3: Title too short', passed: !shortResult.isValid },
  { name: 'Test 4: Description too short', passed: !shortDescResult.isValid },
  { name: 'Test 5: Rationale too short', passed: !shortRationaleResult.isValid },
  { name: 'Test 6: Multiple errors', passed: !multipleResult.isValid },
  { name: 'Test 7: Mixed results', passed: !mixedResult.isValid },
];

const passedCount = testResults.filter(t => t.passed).length;
const totalCount = testResults.length;

testResults.forEach((test, index) => {
  const status = test.passed ? '✓ PASS' : '✗ FAIL';
  console.log(`  ${index + 1}. ${test.name}: ${status}`);
});

console.log();
console.log(`Results: ${passedCount}/${totalCount} tests passed`);
console.log();

if (passedCount === totalCount) {
  console.log('🎉 All validation tests PASSED!');
  console.log();
  console.log('The validation system correctly:');
  console.log('  ✓ Accepts valid ideas with all required fields');
  console.log('  ✓ Rejects ideas missing rationale');
  console.log('  ✓ Rejects ideas with title too short');
  console.log('  ✓ Rejects ideas with description too short');
  console.log('  ✓ Rejects ideas with rationale too short');
  console.log('  ✓ Catches multiple errors in single idea');
  console.log('  ✓ Validates multiple ideas correctly');
  console.log();
  console.log('✅ Ready for production use!');
} else {
  console.log('❌ Some tests failed - please review validation logic');
}

console.log();
console.log('━'.repeat(80));
console.log();

console.log('Next steps:');
console.log('  1. Add API keys to .env file');
console.log('  2. Run: npm run test-validation (full test with AI)');
console.log('  3. Use ValidatedContentIdeasService in your app');
console.log();
