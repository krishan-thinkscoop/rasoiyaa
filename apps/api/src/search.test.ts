import { describe, expect, it } from 'vitest';
import { buildSearchFilter, expandTerm, relevance, tokenize } from './search.js';

describe('product search', () => {
  it('drops filler words and keeps meaningful ones', () => {
    expect(tokenize('Aam ka Achaar')).toEqual(['aam', 'achaar']);
    expect(tokenize('   ')).toEqual([]);
    expect(tokenize('aam\u0000achaar')).toEqual(['aam', 'achaar']);
  });

  it('expands common spellings', () => {
    expect(expandTerm('laddu')).toContain('ladoo');
    expect(expandTerm('pickle')).toContain('achaar');
    expect(expandTerm('burfi')).toContain('barfi');
    expect(expandTerm('jars')).toEqual(['jars', 'jar']);
  });

  it('requires every word to match and escapes regex characters', () => {
    const filter = buildSearchFilter('mango pickle (') as { $and: { $or: Record<string, { $regex: string }>[] }[] };
    expect(filter.$and).toHaveLength(3);
    expect(JSON.stringify(filter.$and[2])).toContain('\\\\(');
    expect(buildSearchFilter('')).toBeNull();
  });

  it('ranks a title match above an ingredient mention', () => {
    const ghee = { title: 'Ghar ka Cow Ghee', category: 'Ghee', ingredients: ['Cow milk'] };
    const ladoo = { title: 'Besan ke Ladoo', category: 'Homemade Sweets', ingredients: ['Gram flour', 'Desi ghee'] };
    expect(relevance(ghee, 'ghee')).toBeGreaterThan(relevance(ladoo, 'ghee'));
  });
  it('ignores pack sizes and words that fit every product', () => {
    expect(tokenize('desi ghee 1 kg')).toEqual(['ghee']);
    expect(tokenize('homemade besan ladoo 500g')).toEqual(['besan', 'ladoo']);
  });
  it('understands sugar free as no added sugar', () => {
    expect(tokenize('sugar free ladoo')).toEqual(['no', 'added', 'sugar', 'ladoo']);
  });
  it('finds flavours by their Hindi names', () => {
    expect(expandTerm('teekha')).toContain('spicy');
    expect(relevance({ title: 'Lal Mirch ka Achaar', flavors: ['Spicy'] }, 'teekha')).toBeGreaterThan(0);
  });
});
