import {
  STORAGE_KEY, MAX_WORDS, countWords, totalWords, sectionStats, computeQuality,
  validateSections, validateEssayType, makeDraft, updateSection, loadState, exportMarkdown,
} from './js/utils.js';
import { ESSAY_TYPES } from './data.js';

for (const t of ESSAY_TYPES) {
  if (!validateEssayType(t)) console.warn('EssayBuilder: invalid essay type', t.id);
}

let currentType = null;
let draft = null;

const $ = (id) => document.getElementById(id);
const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2000);
}

function show(id) {
  ['screenTypes', 'screenEditor'].forEach((s) => $(s).classList.toggle('hidden', s !== id));
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, ...draft }));
  } catch { /* silent */ }
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return loadState(raw);
  } catch {
    return null;
  }
}

// ---------- types ----------
function resumeIfNeeded() {
  const saved = loadDraft();
  if (saved && saved.essayTypeId) {
    const t = ESSAY_TYPES.find(t => t.id === saved.essayTypeId);
    if (t) {
      currentType = t;
      draft = saved;
      show('screenEditor');
      renderEditor();
      return true;
    }
  }
  return false;
}

function renderTypes() {
  show('screenTypes');
  $('typeGrid').innerHTML = ESSAY_TYPES.map(t => `
    <button class="type-card" data-id="${escapeHtml(t.id)}">
      <span class="type-emoji">${t.emoji}</span>
      <span class="type-name">${escapeHtml(t.name)}</span>
      <span class="type-desc">${escapeHtml(t.desc)}</span>
      <span class="type-target">🎯 ${t.targetWords} từ mục tiêu · ${t.sections.length} phần</span>
    </button>
  `).join('');
  $('typeGrid').querySelectorAll('.type-card').forEach(btn => {
    btn.addEventListener('click', () => startEssay(btn.dataset.id));
  });
}

function startEssay(typeId) {
  currentType = ESSAY_TYPES.find(t => t.id === typeId);
  if (!currentType) return;
  const saved = loadDraft();
  if (saved && saved.essayTypeId === typeId) {
    draft = saved;
  } else {
    draft = makeDraft(currentType);
  }
  show('screenEditor');
  renderEditor();
}

// ---------- editor ----------
function renderEditor() {
  if (!currentType || !draft) return;
  $('essayTitle').value = draft.title || '';

  const words = totalWords(draft.sections);
  const target = currentType.targetWords;
  const quality = computeQuality(words, target);
  $('progressFill').style.width = `${Math.min(100, quality.pct)}%`;
  $('progressStats').textContent = `${words} / ${target} từ`;
  $('chipQuality').textContent = `${quality.pct}% · ${quality.label}`;

  $('sectionsList').innerHTML = currentType.sections.map((s, i) => {
    const content = (draft.sections.find(x => x.id === s.id) || {}).content || '';
    const st = sectionStats({ content, minWords: s.minWords });
    const met = st.meetsTarget;
    return `<div class="section-card ${met ? 'met' : ''}" data-section="${escapeHtml(s.id)}">
      <div class="section-head">
        <span class="section-label">${escapeHtml(s.label)}</span>
        <span class="section-target">${st.words} / ${s.minWords} từ</span>
      </div>
      <p class="section-tip">💡 ${escapeHtml(s.tips)}</p>
      <textarea class="section-textarea" data-id="${escapeHtml(s.id)}" placeholder="Viết câu chuyện của bạn ở đây..." aria-label="${escapeHtml(s.label)}">${escapeHtml(content)}</textarea>
      <div class="section-bar"><div class="section-bar-fill" style="width:${st.pct}%"></div></div>
      <div class="section-status">
        <span class="${met ? 'met' : 'pending'}">${met ? '✅ Đạt' : '⏳ Còn ' + (s.minWords - st.words) + ' từ'}</span>
        <span class="${met ? 'met' : 'pending'}">${st.pct}%</span>
      </div>
    </div>`;
  }).join('');

  $('sectionsList').querySelectorAll('.section-textarea').forEach(ta => {
    ta.addEventListener('input', (e) => {
      const id = e.target.dataset.id;
      draft = updateSection(draft, id, e.target.value);
      save();
      renderEditorStats();
    });
  });
}

function renderEditorStats() {
  if (!currentType || !draft) return;
  const words = totalWords(draft.sections);
  const target = currentType.targetWords;
  const quality = computeQuality(words, target);
  $('progressFill').style.width = `${Math.min(100, quality.pct)}%`;
  $('progressStats').textContent = `${words} / ${target} từ`;
  $('chipQuality').textContent = `${quality.pct}% · ${quality.label}`;

  // update meta per section
  currentType.sections.forEach(s => {
    const content = (draft.sections.find(x => x.id === s.id) || {}).content || '';
    const st = sectionStats({ content, minWords: s.minWords });
    const card = $('sectionsList').querySelector(`[data-section="${s.id}"]`);
    if (!card) return;
    const targetEl = card.querySelector('.section-target');
    if (targetEl) targetEl.textContent = `${st.words} / ${s.minWords} từ`;
    const barEl = card.querySelector('.section-bar-fill');
    if (barEl) barEl.style.width = `${st.pct}%`;
    const statusEl = card.querySelector('.section-status');
    if (statusEl) {
      const met = st.meetsTarget;
      statusEl.innerHTML = `<span class="${met ? 'met' : 'pending'}">${met ? '✅ Đạt' : '⏳ Còn ' + (s.minWords - st.words) + ' từ'}</span><span class="${met ? 'met' : 'pending'}">${st.pct}%</span>`;
    }
    card.classList.toggle('met', st.meetsTarget);
  });
}

// ---------- actions ----------
function exportMarkdown_() {
  if (!currentType || !draft) return;
  const md = exportMarkdown(currentType, draft);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(draft.title || currentType.name).replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'essay'}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast('⬇️ Đã xuất Markdown');
}

function resetDraft() {
  if (!currentType) return;
  if (!confirm('Xoá toàn bộ nội dung bài hiện tại?')) return;
  draft = makeDraft(currentType);
  save();
  renderEditor();
  toast('Đã làm mới');
}

function saveManual() {
  if (!currentType || !draft) return;
  draft.title = $('essayTitle').value || '';
  save();
  toast('💾 Đã lưu');
}

// ---------- keyboard ----------
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    saveManual();
    return;
  }
  if (e.key === 'Escape') {
    if (currentType && !$('screenEditor').classList.contains('hidden')) {
      renderTypes();
    }
    e.preventDefault();
  }
});

// ---------- init ----------
function init() {
  if (!resumeIfNeeded()) renderTypes();

  $('btnBack').addEventListener('click', () => renderTypes());
  $('btnExport').addEventListener('click', exportMarkdown_);
  $('btnReset').addEventListener('click', resetDraft);
  $('btnSave').addEventListener('click', saveManual);
  $('essayTitle').addEventListener('input', (e) => {
    if (!draft) return;
    draft.title = e.target.value;
    save();
  });
}

window.ESSAY = {
  get state() { return draft; },
  _debug() {
    return { currentType: currentType?.id, draft: draft && { title: draft.title, sections: draft.sections.map(s => ({ id: s.id, words: countWords(s.content) })) } };
  },
};

init();
