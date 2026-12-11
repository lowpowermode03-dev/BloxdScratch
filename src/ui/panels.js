// Renders the bottom code panel, the right-hand inspector, issues and the
// API reference. Pure view layer driven by main.js.
import { snippetFor } from '../generator/compiler.js';
import { BLOCK_META } from '../blocks/definitions.js';
import { CATEGORY_NAME, CATEGORY_COLOR } from '../blocks/categories.js';
import { CONFIRMED_API, API_NOTES, API_STATUS_LEGEND } from '../data/apiReference.js';
import { EVENTS } from '../blocks/events.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const TOKEN = /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|(\b(?:function|return|for|while|const|let|var|if|else|true|false|null|of|in|break|continue)\b)|(\bapi\b|\bglobalThis\b)/g;

export function highlight(code) {
  return esc(code).replace(TOKEN, (m, com, str, num, kw, idn) => {
    if (com) return `<span class="tok-com">${com}</span>`;
    if (str) return `<span class="tok-str">${str}</span>`;
    if (num) return `<span class="tok-num">${num}</span>`;
    if (kw) return `<span class="tok-key">${kw}</span>`;
    if (idn) return `<span class="tok-api">${idn}</span>`;
    return m;
  });
}

export function renderCode(result, opts = {}) {
  const out = document.getElementById('code-output');
  const count = document.getElementById('char-count');
  const badge = document.getElementById('issues-count');
  const customCode = (opts && opts.customCode) || '';
  const active = customCode.trim() ? customCode : (result.code || '');

  out.innerHTML = active ? highlight(active) : '<span class="muted">// Add blocks to generate code…</span>';

  count.textContent = `${active.length} / 16000`;
  count.classList.toggle('over', active.length > 16000);

  const total = result.issueCount || 0;
  if (badge) {
    if (total > 0) {
      badge.textContent = String(total);
      badge.classList.remove('hidden');
      badge.classList.toggle('warn', result.errorCount === 0);
    } else {
      badge.classList.add('hidden');
    }
  }

  // custom-code indicator
  let flag = document.getElementById('custom-flag');
  if (customCode.trim()) {
    if (!flag) {
      flag = document.createElement('span');
      flag.id = 'custom-flag';
      flag.className = 'meta-chip warn';
      flag.style.marginLeft = '8px';
      document.querySelector('.code-meta').appendChild(flag);
    }
    flag.textContent = 'Editing custom code';
    flag.style.display = '';
  } else if (flag) {
    flag.style.display = 'none';
  }

  // issues list
  const issuesOut = document.getElementById('issues-output');
  issuesOut.innerHTML = '';
  if (total === 0) {
    issuesOut.innerHTML = '<div class="empty" style="padding:18px">No problems found. Your script compiles cleanly.</div>';
  } else {
    const order = [...result.errors, ...result.warnings];
    for (const it of order) {
      const div = document.createElement('div');
      div.className = 'issue ' + (it.level === 'error' ? 'error' : 'warn');
      div.dataset.block = it.blockId;
      div.innerHTML = `<span class="ico">${it.level === 'error' ? '✕' : '⚠'}</span>
        <div><div class="ititle">${esc(it.label)}</div>
        <div class="imeta">${esc(it.message)}</div></div>`;
      div.addEventListener('click', () => {
        document.dispatchEvent(new CustomEvent('bloxd:locate', { detail: { blockId: it.blockId } }));
      });
      issuesOut.appendChild(div);
    }
  }
}

export function renderSelection(block, state, actions) {
  const pane = document.getElementById('inspect-pane');
  if (!block) {
    pane.innerHTML = '<div class="empty">Select a block to see its details and generated code.</div>';
    return;
  }
  const meta = BLOCK_META[block.type] || {};
  const status = meta.apiStatus || 'confirmed';
  const legend = API_STATUS_LEGEND[status] || API_STATUS_LEGEND.confirmed;
  let snippet = '';
  try { snippet = snippetFor(block, state); } catch (e) { snippet = '// ' + e.message; }

  let html = `<div class="insp-block">
    <div class="insp-title">${esc(meta.desc || block.type)}</div>
    <div class="kv"><span class="k">Category</span><span class="v">${esc(CATEGORY_NAME[meta.category] || meta.category || '—')}</span></div>
    <div class="kv"><span class="k">Type</span><span class="v" style="font-family:var(--mono);font-size:11px">${esc(block.type)}</span></div>
    <div class="kv"><span class="k">API status</span><span class="v"><span class="chip ${legend.cls}">${esc(legend.label)}</span></span></div>
    <div class="insp-snippet">${highlight(snippet || '// (empty)')}</div>
    <div class="tiny" style="margin-top:8px">${esc(legend.note)}</div>
  </div>`;

  if (block.type === 'bloxd_custom_js') {
    const code = block.getFieldValue('CODE') || '';
    html += `<div class="section-title">Edit JavaScript</div>
      <textarea id="custom-js-edit" class="field" style="width:100%;min-height:120px;font-family:var(--mono);font-size:11px;background:#0e0e12;color:#cfe9e4;border:1px solid var(--border);border-radius:5px;padding:8px">${esc(code)}</textarea>
      <div class="tiny">Raw JavaScript runs in this block. Keep it synchronous (no setTimeout).</div>`;
  }

  pane.innerHTML = html;

  if (block.type === 'bloxd_custom_js') {
    const ta = document.getElementById('custom-js-edit');
    ta.addEventListener('input', () => {
      block.setFieldValue(ta.value, 'CODE');
      if (actions && actions.recompile) actions.recompile();
    });
  }
}

export function renderProject(result, state) {
  const pane = document.getElementById('stats-pane');
  const s = result.stats || { blockCount: 0, byCategory: {}, variables: [], functions: [], handlers: [] };
  const cats = Object.entries(s.byCategory || {})
    .sort((a, b) => b[1] - a[1])
    .map(([id, n]) => `<span class="chip cat" style="background:${CATEGORY_COLOR[id] || '#666'}">${esc(CATEGORY_NAME[id] || id)} · ${n}</span>`)
    .join('');

  const handlers = (s.handlers || []).map(h => `<span class="chip">${esc(h.name)}${(h.params && h.params.length) ? '(' + esc(h.params.join(', ')) + ')' : ''}</span>`).join(' ') || '<span class="muted">none</span>';

  const vars = (s.variables || []).map(v => `<span class="chip ${v.scope === 'global' ? 'ok' : ''}">${esc(v.name)} <span class="tiny">${esc(v.scope)}</span></span>`).join(' ') || '<span class="muted">none</span>';
  const funcs = (s.functions || []).map(f => `<span class="chip">${esc(f)}()</span>`).join(' ') || '<span class="muted">none</span>';

  pane.innerHTML = `
    <div class="section-title">Overview</div>
    <div class="kv"><span class="k">Total blocks</span><span class="v big-number">${s.blockCount}</span></div>
    <div class="kv"><span class="k">Problems</span><span class="v"><span class="chip ${result.errorCount ? 'err' : (result.warningCount ? 'warn' : 'ok')}">${result.errorCount} errors · ${result.warningCount} warnings</span></span></div>
    <div class="kv"><span class="k">Characters</span><span class="v">${result.charCount} / 16000</span></div>
    <div class="section-title">Event handlers</div><div>${handlers}</div>
    <div class="section-title">Variables</div><div>${vars}</div>
    <div class="section-title">Functions</div><div>${funcs}</div>
    <div class="section-title">Blocks by category</div><div>${cats || '<span class="muted">none</span>'}</div>
  `;
}

export function renderAPI() {
  const pane = document.getElementById('api-pane');
  if (pane.dataset.built) return;
  let html = '';
  for (const g of CONFIRMED_API) {
    html += `<div class="section-title">${esc(g.group)}</div><ul class="api-list">`;
    for (const it of g.items) html += `<li><code class="inline">${esc(it)}</code></li>`;
    html += '</ul>';
  }
  html += '<div class="section-title">Status legend</div>';
  for (const k of Object.keys(API_STATUS_LEGEND)) {
    const l = API_STATUS_LEGEND[k];
    html += `<div class="kv"><span class="v"><span class="chip ${l.cls}">${esc(l.label)}</span></span><span class="k" style="text-align:left">${esc(l.note)}</span></div>`;
  }
  html += '<div class="section-title">Notes</div><ul class="api-list">';
  for (const n of API_NOTES) html += `<li>${esc(n)}</li>`;
  html += '</ul>';
  pane.innerHTML = html;
  pane.dataset.built = '1';
}

export function switchCodeTab(tab) {
  document.querySelectorAll('.ctab').forEach(t => t.classList.toggle('active', t.dataset.ctab === tab));
  document.getElementById('code-output').classList.toggle('hidden', tab !== 'js');
  document.getElementById('raw-output').classList.toggle('hidden', tab !== 'raw');
  document.getElementById('issues-output').classList.toggle('hidden', tab !== 'issues');
}

export function switchInspectorTab(tab) {
  document.querySelectorAll('.itab').forEach(t => t.classList.toggle('active', t.dataset.itab === tab));
  document.getElementById('inspect-pane').classList.toggle('active', tab === 'inspect');
  document.getElementById('stats-pane').classList.toggle('active', tab === 'stats');
  document.getElementById('api-pane').classList.toggle('active', tab === 'api');
}
