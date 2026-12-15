const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'what', 'when', 'where',
  'which', 'who', 'why', 'how', 'can', 'could', 'would', 'should', 'does', 'did',
  'are', 'was', 'were', 'you', 'your', 'into', 'about', 'please', 'explain'
]);

function textFromQuestion(question) {
  if (typeof question === 'string') return question;
  if (Array.isArray(question)) {
    return question.map(part => {
      if (typeof part === 'string') return part;
      if (part && typeof part.text === 'string') return part.text;
      if (part && part.type === 'text' && typeof part.text === 'string') return part.text;
      return '';
    }).filter(Boolean).join(' ');
  }
  if (question && typeof question === 'object' && typeof question.text === 'string') {
    return question.text;
  }
  return '';
}

function tokenize(value) {
  return String(value || '').toLocaleLowerCase()
    .match(/[\p{L}\p{N}]+/gu) || [];
}

export function splitKnowledgeMarkdown(source, content) {
  return String(content || '')
    .split(/(?=^#{1,3} )/m)
    .map(section => section.trim())
    .filter(section => section.length > 80)
    .map(text => ({ source, text }));
}

export function retrieveAiKnowledge(question, chunks, limit = 5) {
  const query = textFromQuestion(question).trim();
  const terms = [...new Set(tokenize(query).filter(term => term.length > 2 && !STOP_WORDS.has(term)))];
  if (!terms.length || !Array.isArray(chunks) || !chunks.length) return '';

  const normalizedQuery = query.toLocaleLowerCase().replace(/\s+/g, ' ');
  const ranked = chunks.map((chunk, index) => {
    const lines = String(chunk.text || '').split('\n');
    const heading = lines.filter(line => /^#{1,3} /.test(line)).join(' ').toLocaleLowerCase();
    const body = String(chunk.text || '').toLocaleLowerCase();
    const headingTokens = new Set(tokenize(heading));
    const bodyTokens = tokenize(body);
    const frequencies = new Map();
    for (const token of bodyTokens) frequencies.set(token, (frequencies.get(token) || 0) + 1);

    let score = 0;
    for (const term of terms) {
      const count = frequencies.get(term) || 0;
      score += Math.min(count, 4);
      if (headingTokens.has(term)) score += 3;
    }
    if (normalizedQuery.length >= 8 && body.includes(normalizedQuery)) score += 5;
    return { ...chunk, score, index };
  }).filter(chunk => chunk.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, Math.max(1, Math.min(Number.isFinite(limit) ? Math.floor(limit) : 5, 10)));

  return ranked.map((chunk, index) =>
    '[Reference ' + (index + 1) + ': ' + chunk.source + ']\n' + chunk.text
  ).join('\n\n');
}
