// ============================================================
// Project storage: localStorage CRUD, Blockly serialization,
// thumbnails, import/export. Self-contained (works offline).
// ============================================================
import { Blockly } from '../engine/workspace.js';
import { CATEGORY_COLOR, CATEGORIES } from '../blocks/categories.js';

const KEY_PROJECTS = 'bloxdscratch.projects';
const KEY_CURRENT = 'bloxdscratch.current';

function uid() {
  return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
}

function readAll() {
  try { return JSON.parse(localStorage.getItem(KEY_PROJECTS) || '[]'); } catch { return []; }
}
function writeAll(list) {
  localStorage.setItem(KEY_PROJECTS, JSON.stringify(list));
}

export function listProjects() {
  return readAll().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export function getProject(id) {
  return readAll().find(p => p.id === id) || null;
}

export function deleteProject(id) {
  writeAll(readAll().filter(p => p.id !== id));
}

// `project` = { id?, name, variables, customCode, blocks(serialized), thumbnail, createdAt? }
export function saveProject(project) {
  const list = readAll();
  const now = Date.now();
  const id = project.id || uid();
  const existing = list.find(p => p.id === id);
  const record = {
    id,
    name: project.name || 'Untitled Project',
    variables: project.variables || [],
    customCode: project.customCode || '',
    blocks: project.blocks || null,
    thumbnail: project.thumbnail || '',
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  if (existing) {
    const i = list.indexOf(existing);
    list[i] = record;
  } else {
    list.push(record);
  }
  writeAll(list);
  return record;
}

export function saveCurrent(project) {
  try { localStorage.setItem(KEY_CURRENT, JSON.stringify(project)); } catch {}
}
export function loadCurrent() {
  try { return JSON.parse(localStorage.getItem(KEY_CURRENT) || 'null'); } catch { return null; }
}
export function clearCurrent() {
  localStorage.removeItem(KEY_CURRENT);
}

// ---- workspace serialization ----
export function serializeWorkspace(workspace) {
  return Blockly.serialization.workspaces.save(workspace);
}
export function loadWorkspace(workspace, data) {
  workspace.clear();
  if (data) Blockly.serialization.workspaces.load(data, workspace);
}

// ---- thumbnail (SVG category bars) ----
export function makeThumbnail(byCategory) {
  const cats = CATEGORIES.filter(c => byCategory && byCategory[c.id]);
  const total = cats.reduce((s, c) => s + (byCategory[c.id] || 0), 0) || 1;
  const W = 180, H = 84, gap = 2;
  const bw = (W - gap * (cats.length + 1)) / Math.max(1, cats.length);
  let x = gap;
  let rects = '';
  for (const c of cats) {
    const h = Math.max(4, Math.round((byCategory[c.id] / total) * (H - 12)));
    rects += `<rect x="${x.toFixed(1)}" y="${(H - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h}" rx="2" fill="${c.color}"/>`;
    x += bw + gap;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#0e0e12"/>${rects}</svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

export function newProjectData(name = 'Untitled Project') {
  const now = Date.now();
  return { id: uid(), name, variables: [], customCode: '', blocks: null, thumbnail: '', createdAt: now, updatedAt: now };
}

export function exportProjectJSON(project) {
  return JSON.stringify({
    format: 'bloxdscratch.project',
    version: 1,
    name: project.name,
    variables: project.variables,
    customCode: project.customCode,
    blocks: project.blocks,
    thumbnail: project.thumbnail,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  }, null, 2);
}

export function importProjectJSON(text) {
  const obj = JSON.parse(text);
  if (obj.format !== 'bloxdscratch.project') throw new Error('Not a BloxdScratch project file.');
  const now = Date.now();
  return {
    id: uid(),
    name: obj.name || 'Imported Project',
    variables: obj.variables || [],
    customCode: obj.customCode || '',
    blocks: obj.blocks || null,
    thumbnail: obj.thumbnail || '',
    createdAt: obj.createdAt || now,
    updatedAt: now,
  };
}
