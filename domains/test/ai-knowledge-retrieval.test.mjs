import test from 'node:test';
import assert from 'node:assert/strict';
import { retrieveAiKnowledge, splitKnowledgeMarkdown } from '../../ai-knowledge/retrieval.mjs';

const chunks = [
  { source: 'MATHEMATICS.md', text: '# Algebra\nSolve linear equations by isolating the variable. Check by substitution. ' + 'Worked examples explain each step. '.repeat(4) },
  { source: 'CYBERSECURITY.md', text: '# Phishing and online safety\nPhishing messages impersonate trusted services to steal passwords. Verify links and report suspicious messages. ' + 'Use multi-factor authentication. '.repeat(4) },
  { source: 'KISWAHILI.md', text: '# Tashbihi na sitiari\nTashbihi compares using kama or mithili ya; sitiari describes one thing as another. ' + 'Give clear contextual examples. '.repeat(4) }
];

test('retrieves the most relevant subject section', () => {
  const result = retrieveAiKnowledge('Explain phishing and how to stay safe online', chunks);
  assert.match(result, /CYBERSECURITY\.md/);
  assert.doesNotMatch(result, /MATHEMATICS\.md/);
});

test('retrieves relevant references from image message text parts', () => {
  const result = retrieveAiKnowledge([
    { type: 'text', text: 'Please solve this algebra equation' },
    { type: 'image_url', image_url: { url: 'data:image/png;base64,AA==' } }
  ], chunks);
  assert.match(result, /MATHEMATICS\.md/);
});

test('supports Kiswahili terms and heading relevance', () => {
  const result = retrieveAiKnowledge('Eleza tofauti kati ya tashbihi na sitiari', chunks);
  assert.match(result, /KISWAHILI\.md/);
});

test('returns an empty string for non-text attachments or empty questions', () => {
  assert.equal(retrieveAiKnowledge([{ type: 'image_url' }], chunks), '');
  assert.equal(retrieveAiKnowledge('   ', chunks), '');
});

test('splits knowledge markdown into useful heading-based sections', () => {
  const markdown = '# First topic\n' + 'Useful learning content. '.repeat(5) + '\n\n## Second topic\n' + 'More useful content. '.repeat(5);
  const result = splitKnowledgeMarkdown('LESSON.md', markdown);
  assert.equal(result.length, 2);
  assert.equal(result[0].source, 'LESSON.md');
  assert.match(result[1].text, /^## Second topic/);
});
