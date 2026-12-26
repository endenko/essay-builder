import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  countWords, totalWords, sectionStats, computeQuality,
  validateSections, validateEssayType, makeDraft, updateSection, loadState, exportMarkdown,
  MAX_WORDS,
} from '../js/utils.js';
import { ESSAY_TYPES, SECTIONS_ORDER } from '../data.js';

test('countWords: splits on whitespace, trims', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('  '), 0);
  assert.equal(countWords('hello world'), 2);
  assert.equal(countWords('a  b\tc\n d'), 4);
});

test('totalWords: sums sections', () => {
  const sections = [{ content: 'one two three' }, { content: 'four' }];
  assert.equal(totalWords(sections), 4);
});

test('sectionStats: words / min / pct / meetsTarget', () => {
  const s = sectionStats({ content: 'one two three four five', minWords: 4 });
  assert.equal(s.words, 5);
  assert.equal(s.meetsTarget, true);
  assert.equal(s.pct, 100); // 5/4 = 125 → capped at 100
  const empty = sectionStats({ content: '', minWords: 30 });
  assert.equal(empty.meetsTarget, false);
  assert.equal(empty.pct, 0);
});

test('computeQuality: ratings by pct', () => {
  assert.equal(computeQuality(100, 100).rating, 'excellent');
  assert.equal(computeQuality(80, 100).rating, 'good');
  assert.equal(computeQuality(60, 100).rating, 'ok');
  assert.equal(computeQuality(30, 100).rating, 'low');
  assert.equal(computeQuality(1, 100).rating, 'empty');
  assert.equal(computeQuality(0, 100).label, 'Chưa bắt đầu');
});

test('validateSections / validateEssayType: all essay types pass', () => {
  for (const t of ESSAY_TYPES) {
    assert.ok(validateEssayType(t), `type ${t.id} valid`);
  }
  assert.ok(validateSections(ESSAY_TYPES[0].sections));
  assert.equal(validateSections([]), false);
  assert.equal(validateEssayType({ id: 'x' }), false);
});

test('makeDraft: creates sections with empty content', () => {
  const draft = makeDraft(ESSAY_TYPES[0]);
  assert.equal(draft.essayTypeId, 'opinion');
  assert.equal(draft.sections.length, 5);
  assert.equal(draft.sections[0].content, '');
  assert.equal(draft.title, '');
});

test('updateSection: replaces content, updates timestamp', () => {
  const draft = makeDraft(ESSAY_TYPES[0]);
  const newDraft = updateSection(draft, 'hook', 'đây là nội dung');
  assert.equal(newDraft.sections.find(s => s.id === 'hook').content, 'đây là nội dung');
  assert.equal(newDraft.sections.find(s => s.id === 'thesis').content, '');
  assert.ok(newDraft.updatedAt >= draft.updatedAt);
});

test('loadState: garbage-safe, valid survives', () => {
  assert.equal(loadState(null), null);
  assert.equal(loadState('junk'), null);
  const valid = { essayTypeId: 'opinion', title: 'Test', sections: [{ id: 'hook', content: 'hi' }, { id: 'thesis', content: 'hey' }], updatedAt: 1 };
  const s = loadState(JSON.stringify(valid));
  assert.equal(s.essayTypeId, 'opinion');
  assert.equal(s.title, 'Test');
  assert.equal(s.sections.length, 2);
});

test('exportMarkdown: includes title, sections, word total', () => {
  const t = ESSAY_TYPES[0];
  const draft = { essayTypeId: 'opinion', title: 'Test Essay', sections: [
    { id: 'hook', content: 'This is the hook.' },
    { id: 'thesis', content: 'This is the thesis.' },
    { id: 'body1', content: 'Body one.' },
    { id: 'body2', content: 'Body two.' },
    { id: 'conclusion', content: 'The end.' },
  ], updatedAt: 0 };
  const md = exportMarkdown(t, draft);
  assert.ok(md.includes('# Test Essay'));
  assert.ok(md.includes('## Intro (khởi đầu)'));
  assert.ok(md.includes('_Tổng:'));
  assert.ok(md.includes('từ / mục tiêu'));
});

test('SECTIONS_ORDER: 5 expected sections', () => {
  assert.deepEqual(SECTIONS_ORDER, ['hook', 'thesis', 'body1', 'body2', 'conclusion']);
});

test('MAX_WORDS cap exists', () => {
  assert.equal(MAX_WORDS, 1000);
});
