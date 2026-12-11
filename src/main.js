// ============================================================
// BloxdScratch — application bootstrap and wiring.
// Connects the Blockly workspace, the Bloxd generator/compiler,
// projects, templates, inspector, search and toolbar.
// ============================================================
import { createWorkspace, Blockly, spawnBlock } from './engine/workspace.js';
import { compile } from './generator/compiler.js';
import * as storage from './projects/storage.js';
import * as tpl from './projects/templates.js';
import { state, syncFunctions } from './state.js';
import { BLOCKS, BLOCK_META } from './blocks/definitions.js';
import * as panels from './ui/panels.js';
import * as modals from './ui/modals.js';
import { toast } from './ui/toast.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

let ws = null;
let lastResult = null;
let selectedBlock = null;
let compileTimer = null;
let saveTimer = null;

// ---------------- project lifecycle ----------------
function freshProject(name = 'Untitled Project') {
  state.project = storage.newProjectData(name);
  state.variables = [];
  state.functions = {};
  $('#project-name').value = name;
  $('#save-state').textContent = 'saved';
  $('#save-state').className = 'save-state';
}

function loadProjectData(project) {
  state.project = project;
  state.variables = (project.variables || []).map(v => ({ ...v }));
  state.functions = {};
  $('#project-name').value = project.name || 'Untitled Project';
  ws.clear();
  if (project.blocks) Blockly.serialization.workspaces.load(project.blocks, ws);
  try { ws.cleanUp(); } catch (e) {}
  syncFunctions(ws);
  $('#save-state').textContent = 'saved';
  $('#save-state').className = 'save-state';
  recompile();
}

function activeCode() {
  const c = state.project?.customCode || '';
  return c.trim() ? c : (lastResult ? lastResult.code : '');
}

// Safe selection helpers (Blockly v11 selection API quirks)
function getSelectedBlock() {
  try { return ws.getSelected && ws.getSelected() ? ws.getSelected() : null; } catch (e) { return null; }
}
function selectBlock(b) {
  try { if (b.select) b.select(); } catch (e) {}
}

// ---------------- compile + display ----------------
function recompile() {
  syncFunctions(ws);
  lastResult = compile(ws, state);
  panels.renderCode(lastResult, { customCode: state.project?.customCode || '' });
  panels.renderProject(lastResult, state);
  const ss = $('#save-state');
  ss.textContent = 'saved'; ss.className = 'save-state';
}

function scheduleCompile() {
  const ss = $('#save-state');
  ss.textContent = 'editing…'; ss.className = 'save-state dirty';
  clearTimeout(compileTimer);
  compileTimer = setTimeout(recompile, 250);
  scheduleSave();
}

// ---------------- autosave ----------------
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const ss = $('#save-state'); ss.textContent = 'saving…'; ss.className = 'save-state saving';
    const data = buildProjectData();
    storage.saveCurrent(data);
    if (state.project.id) storage.saveProject(data);
    ss.textContent = 'saved'; ss.className = 'save-state';
  }, 800);
}

function buildProjectData() {
  const blocks = storage.serializeWorkspace(ws);
  const thumb = lastResult ? storage.makeThumbnail(lastResult.stats.byCategory) : '';
  return {
    id: state.project.id,
    name: $('#project-name').value || 'Untitled Project',
    variables: state.variables,
    customCode: state.project.customCode || '',
    blocks,
    thumbnail: thumb,
    createdAt: state.project.createdAt,
    updatedAt: Date.now(),
  };
}

// ---------------- selection / inspector ----------------
function updateSelection() {
  const b = getSelectedBlock();
  selectedBlock = b;
  if (b) {
    panels.switchInspectorTab('inspect');
    panels.renderSelection(b, state, { recompile });
  } else {
    $('#inspect-pane').innerHTML = '<div class="empty">Select a block to see its details and generated code.</div>';
  }
}

// ---------------- toolbar actions ----------------
function doNew() {
  if (!confirm('Start a new project? Unsaved changes to the current project will be lost.')) return;
  ws.clear();
  freshProject();
  recompile();
  toast('New project created');
}

function doOpen() {
  modals.openProjectsModal({
    open: (id) => { const p = storage.getProject(id); if (p) { loadProjectData(p); toast('Opened "' + p.name + '"'); } },
    newProject: () => doNew(),
  });
}

function doTemplates() {
  modals.openTemplatesModal({
    useTemplate: (t) => {
      ws.clear();
      t.build(ws);
      try { ws.cleanUp(); } catch (e) {}
      // Keep variables the template registered; just set up a fresh project record.
      state.project = storage.newProjectData((t.name || 'Template') + ' (template)');
      state.functions = {};
      $('#project-name').value = state.project.name;
      $('#save-state').textContent = 'saved';
      $('#save-state').className = 'save-state';
      syncFunctions(ws);
      recompile();
      toast('Loaded template: ' + t.name);
    },
  });
}

function doSave() {
  const data = buildProjectData();
  if (!data.id) data.id = 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  state.project.id = data.id;
  state.project.createdAt = state.project.createdAt || Date.now();
  const saved = storage.saveProject(data);
  storage.saveCurrent(saved);
  state.project = saved;
  $('#save-state').textContent = 'saved'; $('#save-state').className = 'save-state';
  toast('Project saved', 'ok');
}

function doSaveAs() {
  modals.openPrompt({
    title: 'Save project as…', label: 'New project name', value: ($('#project-name').value || 'Untitled') + ' copy',
    confirmLabel: 'Save',
    onConfirm: (name) => {
      const data = buildProjectData();
      delete data.id;
      data.name = name;
      const saved = storage.saveProject(data);
      storage.saveCurrent(saved);
      state.project = saved;
      $('#project-name').value = name;
      toast('Saved as "' + name + '"', 'ok');
    },
  });
}

function doExportJSON() {
  const data = buildProjectData();
  if (!data.id) data.id = 'p_' + Date.now().toString(36);
  const text = storage.exportProjectJSON(data);
  modals.downloadText(text, (data.name || 'project') + '.bloxd.json');
  toast('Exported project JSON', 'ok');
}

function doImportJSON(file) {
  modals.readFileText(file).then((text) => {
    const proj = storage.importProjectJSON(text);
    const saved = storage.saveProject(proj);
    loadProjectData(saved);
    toast('Imported "' + saved.name + '"', 'ok');
  }).catch((e) => toast('Import failed: ' + e.message, 'error'));
}

function doUndo() { ws.undo(false); }
function doRedo() { ws.undo(true); }
function doDuplicate() {
  const b = getSelectedBlock();
  if (!b) return;
  const json = Blockly.serialization.blocks.save(b);
  const nb = Blockly.serialization.blocks.append(json, ws);
  nb.moveBy(28, 28);
  selectBlock(nb);
}
function doDelete() {
  const b = ws.getSelected();
  if (b) { b.dispose(true); }
}
function doZoomIn() { try { ws.zoomCenter(1.2); } catch (e) {} }
function doZoomOut() { try { ws.zoomCenter(1 / 1.2); } catch (e) {} }
function doZoomReset() { try { ws.zoomToFit(); } catch (e) {} }
function doCollapse() {
  const all = ws.getAllBlocks(false);
  const anyOpen = all.some(b => !b.isCollapsed());
  all.forEach(b => b.setCollapsed(anyOpen));
  toast(anyOpen ? 'Collapsed blocks' : 'Expanded blocks');
}
function doSearch() { $('#search-panel').classList.toggle('hidden'); $('#search-input').focus(); }
function doVars() { modals.openVariablesModal({ onChange: () => { syncFunctions(ws); recompile(); } }); }
function doValidate() {
  recompile();
  panels.switchCodeTab('issues');
  const e = lastResult.errorCount, w = lastResult.warningCount;
  if (e === 0 && w === 0) toast('No problems found', 'ok');
  else toast(`${e} error(s), ${w} warning(s) — see the Issues tab`, e ? 'error' : 'warn');
}
function doHelp() { modals.openHelpModal(); }
function doCopyJS() {
  const code = activeCode();
  navigator.clipboard?.writeText(code).then(() => toast('JavaScript copied', 'ok'), () => fallbackCopy(code));
}
function fallbackCopy(code) {
  const ta = document.createElement('textarea'); ta.value = code; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); toast('JavaScript copied', 'ok'); } catch { toast('Copy failed', 'error'); }
  ta.remove();
}
function doDownloadJS() {
  modals.downloadText(activeCode(), ($('#project-name').value || 'bloxd') + '.js');
  toast('Downloaded .js', 'ok');
}
function doToggleCode() {
  const cp = $('#codepanel');
  cp.classList.toggle('collapsed');
}

// ---------------- custom JS editing ----------------
let editMode = false;
let editBtns = null;
function ensureEditArea() {
  if ($('#code-edit')) return;
  const ta = document.createElement('textarea');
  ta.id = 'code-edit'; ta.className = 'code-output hidden';
  ta.style.whiteSpace = 'pre'; ta.spellcheck = false;
  $('#codepanel').insertBefore(ta, $('#issues-output'));
}
function setupCodeButtons() {
  if (editBtns) return editBtns;
  const meta = document.querySelector('.code-meta');
  const mk = (label, action) => {
    const b = document.createElement('button');
    b.className = 'tb-btn small'; b.textContent = label; b.dataset.action = action;
    meta.appendChild(b); return b;
  };
  editBtns = { edit: mk('Edit JS', 'edit-js'), apply: mk('Apply', 'apply-js'), revert: mk('Revert', 'revert-js') };
  editBtns.apply.style.display = 'none';
  editBtns.revert.style.display = 'none';
  return editBtns;
}
function updateEditButtons() {
  const b = setupCodeButtons();
  b.edit.style.display = editMode ? 'none' : '';
  b.apply.style.display = editMode ? '' : 'none';
  b.revert.style.display = editMode ? '' : 'none';
}
function doEditJS() {
  ensureEditArea();
  const ta = $('#code-edit');
  ta.value = activeCode();
  ta.classList.remove('hidden');
  $('#code-output').classList.add('hidden');
  $('#raw-output').classList.add('hidden');
  editMode = true;
  updateEditButtons();
}
function doApplyJS() {
  state.project.customCode = $('#code-edit').value;
  editMode = false;
  $('#code-edit').classList.add('hidden');
  $('#code-output').classList.remove('hidden');
  updateEditButtons();
  recompile();
  toast('Custom JavaScript applied', 'ok');
}
function doRevertJS() {
  state.project.customCode = '';
  editMode = false;
  $('#code-edit').classList.add('hidden');
  $('#code-output').classList.remove('hidden');
  updateEditButtons();
  recompile();
  toast('Reverted to generated code');
}

// ---------------- block search ----------------
function buildSearchIndex() {
  return BLOCKS.map(b => ({
    type: b.type, desc: b.desc || b.type, category: b.category,
    keywords: (b.keywords || []).join(' '),
  }));
}
const SEARCH_INDEX = buildSearchIndex();
function runSearch(q) {
  q = (q || '').toLowerCase().trim();
  const out = $('#search-results');
  out.innerHTML = '';
  const matches = SEARCH_INDEX.filter(b =>
    !q || b.desc.toLowerCase().includes(q) || b.type.toLowerCase().includes(q) || b.keywords.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)
  ).slice(0, 60);
  if (!matches.length) { out.innerHTML = '<div class="empty">No blocks match your search.</div>'; return; }
  for (const m of matches) {
    const cat = BLOCK_META[m.type]?.apiStatus;
    const legend = { confirmed: 'ok', uncertain: 'warn', unsupported: 'err', custom: 'ok' }[cat] || 'ok';
    const card = document.createElement('div');
    card.className = 'search-card';
    card.style.borderLeftColor = ({ events: '#ef5350', player: '#42a5f5', world: '#66bb6a', logic: '#ffa726', loops: '#ab47bc', vars: '#ffca28', math: '#26c6da', text: '#26a69a', functions: '#ec407a', timers: '#78909c', ui: '#5c6bc0', custom: '#cfcfcf' }[m.category] || '#888');
    card.innerHTML = `<div class="sc-cat">${m.category}</div><div class="sc-name">${m.desc}</div>`;
    card.addEventListener('click', () => {
      spawnBlock(ws, m.type);
      $('#search-panel').classList.add('hidden');
      toast('Added block: ' + m.desc);
    });
    out.appendChild(card);
  }
}

// ---------------- event wiring ----------------
function wireEvents() {
  // global delegated click for [data-action]
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-action]');
    if (!t) return;
    const a = t.dataset.action;
    const map = {
      'new': doNew, 'open': doOpen, 'templates': doTemplates, 'save': doSave, 'saveas': doSaveAs,
      'export-json': doExportJSON, 'import-json': pickImport, 'undo': doUndo, 'redo': doRedo,
      'duplicate': doDuplicate, 'delete': doDelete, 'zoom-in': doZoomIn, 'zoom-out': doZoomOut,
      'zoom-reset': doZoomReset, 'collapse': doCollapse, 'search': doSearch, 'vars': doVars,
      'validate': doValidate, 'help': doHelp, 'copy-js': doCopyJS, 'download-js': doDownloadJS,
      'toggle-code': doToggleCode, 'search-close': () => $('#search-panel').classList.add('hidden'),
      'edit-js': doEditJS, 'apply-js': doApplyJS, 'revert-js': doRevertJS,
    };
    if (map[a]) { e.preventDefault(); map[a](); }
  });

  // import file input
  const fi = document.createElement('input');
  fi.type = 'file'; fi.accept = '.json,application/json'; fi.style.display = 'none';
  fi.addEventListener('change', () => { if (fi.files[0]) doImportJSON(fi.files[0]); fi.value = ''; });
  document.body.appendChild(fi);
  function pickImport() { fi.click(); }

  // code tabs
  $$('.ctab').forEach(b => b.addEventListener('click', () => {
    panels.switchCodeTab(b.dataset.ctab);
    if (b.dataset.ctab === 'raw') {
      $('#raw-output').textContent = JSON.stringify(storage.serializeWorkspace(ws), null, 1);
    }
  }));
  // inspector tabs
  $$('.itab').forEach(b => b.addEventListener('click', () => panels.switchInspectorTab(b.dataset.itab)));

  // mobile nav
  $$('#mobile-nav button').forEach(b => b.addEventListener('click', () => {
    $$('#mobile-nav button').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    const tab = b.dataset.mtab;
    $('#inspector').classList.toggle('mobile-show', tab === 'inspector');
    $('#codepanel').style.display = (tab === 'code') ? 'flex' : '';
    $('#blockly-area').style.display = (tab === 'blocks' || tab === 'projects') ? '' : 'none';
    if (tab === 'projects') doOpen();
  }));

  // project name editing
  $('#project-name').addEventListener('input', () => { scheduleSave(); });

  // search input
  $('#search-input').addEventListener('input', (e) => runSearch(e.target.value));

  // keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); doSave(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); doUndo(); }
    else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) { e.preventDefault(); doRedo(); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && !typing && ws.getSelected()) { e.preventDefault(); doDelete(); }
  });

  // workspace change => recompile + autosave; selection => inspector
  ws.addChangeListener((ev) => {
    if (ev.type === 'selected' || ev.type === 'ui') { updateSelection(); return; }
    scheduleCompile();
  });
  ws.addChangeListener(() => { panels.renderAPI(); });

  // locate block from issues
  document.addEventListener('bloxd:locate', (e) => {
    const b = ws.getBlockById(e.detail.blockId);
    if (b) {
      try { ws.centerOnBlock(b.id); } catch (err) {}
      selectBlock(b);
      updateSelection();
    }
  });
}

// ---------------- boot ----------------
function boot() {
  const div = document.getElementById('blockly-div');
  ws = createWorkspace(div);
  panels.renderAPI();
  panels.switchInspectorTab('inspect');
  wireEvents();
  setupCodeButtons();

  const current = storage.loadCurrent();
  if (current && (current.blocks || current.name)) {
    loadProjectData(current);
    toast('Restored your last session', 'ok');
  } else {
    freshProject();
    recompile();
  }
  runSearch('');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
