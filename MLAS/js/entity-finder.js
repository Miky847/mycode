// ============================================================================
// js/entity-finder.js — Tìm thực thể theo tên/bí danh/phụ đề (Ctrl+F), nhảy tới và vừa khung kết quả.
// ============================================================================

/* ===== MODULE: entity-finder ===== */
let _finderMatches = [];
let _finderIndex = -1;

function finderTextOf(e) {
  return [e.name, e.shapeText, e.subtitle, (e.aliases || []).join(' '), (e.identifiers || []).join(' ')]
    .filter(Boolean).join('\n');
}
function finderMatchesFor(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const qn = (typeof qualityNormalize === 'function') ? qualityNormalize(q) : q;
  return state.entities.filter((e) => {
    const hay = finderTextOf(e);
    return hay.toLowerCase().includes(q) || (typeof qualityNormalize === 'function' && qualityNormalize(hay).includes(qn));
  });
}
function finderJumpTo(id, keepOpen) {
  const e = state.entities.find((x) => x.id === id);
  if (!e) return;
  state.selection = { type: 'entity', ids: [e.id] };
  renderAll();
  if (typeof fitToSelection === 'function') fitToSelection();
  else if (typeof fitToScreen === 'function') fitToScreen();
  if (!keepOpen && typeof closeEntityFinder === 'function') closeEntityFinder();
  showToast(e.name || e.shapeText || e.id);
}
function finderStep(dir) {
  if (!_finderMatches.length) return;
  _finderIndex = ((_finderIndex + dir) % _finderMatches.length + _finderMatches.length) % _finderMatches.length;
  const id = _finderMatches[_finderIndex].id;
  state.selection = { type: 'entity', ids: [id] };
  renderAll();
  if (typeof fitToSelection === 'function') fitToSelection();
  finderRenderResults();
}
function finderRenderResults() {
  const list = document.getElementById('finder-results');
  const count = document.getElementById('finder-count');
  if (!list) return;
  const q = document.getElementById('finder-input')?.value || '';
  _finderMatches = finderMatchesFor(q);
  if (count) count.textContent = q.trim() ? `${_finderMatches.length}` : '';
  if (!q.trim()) { list.innerHTML = ''; return; }
  if (!_finderMatches.length) {
    list.innerHTML = `<div class="px-2.5 py-2 text-[11px] opacity-60">Không tìm thấy thực thể phù hợp</div>`;
    return;
  }
  list.innerHTML = _finderMatches.slice(0, 30).map((e, i) => {
    const title = (e.name || e.shapeText || e.id).replace(/\n/g, ' ');
    const sub = (e.subtitle || '').replace(/\n/g, ' ').slice(0, 60);
    const active = i === _finderIndex ? 'bg-blue-100 dark:bg-blue-900/40' : '';
    return `<button type="button" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 ${active}" onclick="finderJumpTo('${e.id}')">
      <span class="block text-xs font-semibold truncate">${escapeHTML(title)}</span>
      ${sub ? `<span class="block text-[10px] opacity-60 truncate">${escapeHTML(sub)}</span>` : ''}
    </button>`;
  }).join('') + (_finderMatches.length > 30 ? `<div class="px-2.5 py-1 text-[10px] opacity-50">… ${_finderMatches.length - 30} kết quả nữa — gõ tiếp để thu hẹp</div>` : '');
}
function openEntityFinder() {
  closeAllMenus();
  let panel = document.getElementById('entity-finder-panel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'entity-finder-panel';
    panel.className = 'no-print absolute top-3 left-1/2 -translate-x-1/2 w-[min(380px,calc(100%-24px))] rounded-xl border shadow-2xl p-2 z-40';
    panel.style.cssText = 'background:var(--panel-bg);border-color:var(--panel-border)';
    panel.innerHTML = `
      <div class="flex items-center gap-1.5">
        <span class="text-sm">🔍</span>
        <input id="finder-input" type="search" placeholder="Tìm thực thể theo tên, bí danh, định danh..." class="flex-1 min-w-0 p-1.5 rounded-lg border text-xs outline-none" style="background:var(--bg-canvas);border-color:var(--panel-border)" />
        <span id="finder-count" class="text-[10px] opacity-60 min-w-[16px] text-center"></span>
        <button type="button" class="px-1.5 py-1 rounded border text-[11px]" onclick="finderStep(-1)" title="Kết quả trước (Shift+Enter)">↑</button>
        <button type="button" class="px-1.5 py-1 rounded border text-[11px]" onclick="finderStep(1)" title="Kết quả tiếp (Enter)">↓</button>
        <button type="button" class="px-1.5 py-1 rounded border text-[11px]" onclick="closeEntityFinder()" title="Đóng (Esc)">✕</button>
      </div>
      <div id="finder-results" class="mt-1 max-h-56 overflow-y-auto"></div>`;
    document.getElementById('canvas-container').appendChild(panel);
    const inp = panel.querySelector('#finder-input');
    inp.addEventListener('input', () => { _finderIndex = -1; finderRenderResults(); });
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); finderStep(ev.shiftKey ? -1 : 1); }
      if (ev.key === 'Escape') { ev.stopPropagation(); closeEntityFinder(); }
      ev.stopPropagation();
    });
  }
  panel.classList.remove('hidden');
  const inp = panel.querySelector('#finder-input');
  if (inp) { inp.focus(); inp.select(); }
  _finderIndex = -1;
  finderRenderResults();
  if (typeof reapplyActiveLang === 'function') reapplyActiveLang();
}
function closeEntityFinder() {
  const panel = document.getElementById('entity-finder-panel');
  if (panel) panel.classList.add('hidden');
}
/* ===== END MODULE: entity-finder ===== */
