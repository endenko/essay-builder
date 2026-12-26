// EssayBuilder — pure helpers
export const STORAGE_KEY = 'essay-builder:state:v1';
export const MAX_WORDS = 1000;

export function countWords(text) {
  if (!text) return 0;
  return String(text).trim().split(/\s+/).filter(w => w.length > 0).length;
}

export function totalWords(sections) {
  if (!Array.isArray(sections)) return 0;
  return sections.reduce((sum, s) => sum + countWords(s?.content || ''), 0);
}

export function sectionStats(section) {
  const words = countWords(section?.content || '');
  const min = section?.minWords || 0;
  return {
    words,
    min,
    pct: min > 0 ? Math.min(100, Math.round((words / min) * 100)) : 100,
    meetsTarget: words >= min,
  };
}

export function computeQuality(words, target) {
  const pct = target > 0 ? Math.round((words / target) * 100) : 0;
  if (pct >= 95) return { pct, rating: 'excellent', label: 'Xuất sắc' };
  if (pct >= 75) return { pct, rating: 'good', label: 'Tốt' };
  if (pct >= 50) return { pct, rating: 'ok', label: 'Khá' };
  if (pct >= 25) return { pct, rating: 'low', label: 'Cần thêm' };
  return { pct, rating: 'empty', label: 'Chưa bắt đầu' };
}

export function validateSections(sections) {
  if (!Array.isArray(sections)) return false;
  if (sections.length < 5) return false;
  return sections.every(s =>
    s &&
    typeof s.id === 'string' && s.id.trim() &&
    typeof s.label === 'string' && s.label.trim() &&
    typeof s.minWords === 'number' && s.minWords >= 0 &&
    typeof s.tips === 'string'
  );
}

export function validateEssayType(t) {
  if (!t || typeof t !== 'object') return false;
  if (!t.id || !t.name) return false;
  if (!Array.isArray(t.sections) || !validateSections(t.sections)) return false;
  return true;
}

export function makeDraft(essayType) {
  return {
    essayTypeId: essayType.id,
    title: '',
    sections: essayType.sections.map(s => ({ id: s.id, content: '' })),
    updatedAt: Date.now(),
  };
}

export function updateSection(draft, sectionId, content) {
  return {
    ...draft,
    sections: draft.sections.map(s => s.id === sectionId ? { ...s, content } : s),
    updatedAt: Date.now(),
  };
}

export function loadState(raw) {
  try {
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.essayTypeId) return null;
    if (!Array.isArray(parsed.sections)) return null;
    const sections = parsed.sections
      .filter(s => s && typeof s.id === 'string')
      .map(s => ({ id: s.id, content: String(s.content || '') }));
    return {
      essayTypeId: String(parsed.essayTypeId),
      title: String(parsed.title || ''),
      sections,
      updatedAt: Number.isFinite(parsed.updatedAt) ? parsed.updatedAt : 0,
    };
  } catch {
    return null;
  }
}

export function exportMarkdown(essayType, draft) {
  const lines = [`# ${draft.title || essayType.name}`, '', `> ${essayType.desc}`, '', '---', ''];
  essayType.sections.forEach(s => {
    const content = (draft.sections.find(x => x.id === s.id) || {}).content || '';
    lines.push(`## ${s.label}`, '', content || '_(Chưa viết)_', '');
  });
  const words = totalWords(draft.sections.map(s => ({ content: s.content })));
  lines.push('---', '', `_Tổng: ${words} từ / mục tiêu ${essayType.targetWords} từ_`);
  return lines.join('\n');
}
