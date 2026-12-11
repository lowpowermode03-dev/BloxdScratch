// Modal system: generic modal + project / template / variable / help dialogs.
import { listProjects, deleteProject, exportProjectJSON, getProject } from '../projects/storage.js';
import { getTemplates } from '../projects/templates.js';
import { CONFIRMED_API, API_NOTES } from '../data/apiReference.js';
import { state } from '../state.js';
import { toast } from './toast.js';

function el(tag, props = {}, children = []) {
  const e = document.createElement(tag);
  for (const k in props) {
    if (k === 'class') e.className = props[k];
    else if (k === 'html') e.innerHTML = props[k];
    else if (k === 'text') e.textContent = props[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]);
    else e.setAttribute(k, props[k]);
  }
  for (const c of [].concat(children)) if (c) e.appendChild(c);
  return e;
}

export function openModal({ title, footer = [], wide = false }) {
  const root = document.getElementById('modal-root');
  const back = el('div', { class: 'modal-back' });
  const modal = el('div', { class: 'modal' + (wide ? ' wide' : '') });
  const head = el('div', { class: 'modal-head' }, [el('h2', { text: title }), el('button', { class: 'x', text: '×', title: 'Close', onclick: () => close() })]);
  const body = el('div', { class: 'modal-body' });
  const foot = el('div', { class: 'modal-foot' });
  for (const f of footer) {
    const b = el('button', { class: 'btn' + (f.cls ? ' ' + f.cls : ''), text: f.label, onclick: () => f.onClick && f.onClick(close) });
    foot.appendChild(b);
  }
  modal.append(head, body, foot);
  back.appendChild(modal);
  root.appendChild(back);
  const close = () => back.remove();
  back.addEventListener('click', e => { if (e.target === back) close(); });
  return { close, body, foot, modal };
}

export function openPrompt({ title, label, value = '', confirmLabel = 'OK', onConfirm }) {
  const m = openModal({
    title,
    footer: [
      { label: 'Cancel' },
      { label: confirmLabel, cls: 'primary', onClick: (close) => { const v = m.body.querySelector('input').value.trim(); if (v) { onConfirm(v); close(); } } },
    ],
  });
  m.body.appendChild(el('div', { class: 'field' }, [el('label', { text: label }), el('input', { type: 'text', value, placeholder: label })]));
  setTimeout(() => { const i = m.body.querySelector('input'); if (i) { i.focus(); } }, 30);
  return m;
}

export function openProjectsModal(actions) {
  const m = openModal({
    title: 'Projects',
    footer: [
      { label: 'New project', cls: 'primary', onClick: () => { actions.newProject(); m.close(); } },
      { label: 'Close' },
    ],
    wide: true,
  });
  const grid = el('div', { class: 'proj-grid' });
  m.body.appendChild(grid);

  function render() {
    grid.innerHTML = '';
    const projects = listProjects();
    if (!projects.length) {
      grid.appendChild(el('div', { class: 'empty', text: 'No saved projects yet. Build something and press Save!' }));
      return;
    }
    for (const p of projects) {
      const card = el('div', { class: 'proj-card' });
      const thumb = el('div', { class: 'proj-thumb' });
      if (p.thumbnail) thumb.style.backgroundImage = `url("${p.thumbnail}")`; thumb.style.backgroundSize = 'cover';
      const info = el('div', { class: 'proj-info' }, [
        el('div', { class: 'pn', text: p.name }),
        el('div', { class: 'pm', text: new Date(p.updatedAt).toLocaleString() }),
      ]);
      const acts = el('div', { class: 'proj-actions' }, [
        el('button', { class: 'btn primary', text: 'Open', onclick: () => { actions.open(p.id); m.close(); } }),
        el('button', { class: 'btn', text: 'Export', onclick: () => downloadText(exportProjectJSON(p), p.name + '.bloxd.json') }),
        el('button', { class: 'btn danger', text: 'Delete', onclick: () => { if (confirm('Delete "' + p.name + '"?')) { deleteProject(p.id); render(); } } }),
      ]);
      card.append(thumb, info, acts);
      grid.appendChild(card);
    }
  }
  render();
  return m;
}

export function openTemplatesModal(actions) {
  const m = openModal({ title: 'Starter Templates', wide: true });
  const grid = el('div', { class: 'tpl-grid' });
  for (const t of getTemplates()) {
    const card = el('div', { class: 'tpl-card', onclick: () => { actions.useTemplate(t); m.close(); } }, [
      el('h3', { text: t.name }),
      el('p', { text: t.desc }),
      el('div', { class: 'tpl-tag' }, [el('span', { class: 'chip', text: t.tag })]),
    ]);
    grid.appendChild(card);
  }
  m.body.appendChild(grid);
  return m;
}

export function openVariablesModal(actions) {
  const m = openModal({
    title: 'Variables',
    footer: [
      { label: 'Done', cls: 'primary' },
    ],
  });
  const list = el('div', {});
  function render() {
    list.innerHTML = '';
    if (!state.variables.length) list.appendChild(el('div', { class: 'empty', text: 'No variables yet.' }));
    for (const v of state.variables) {
      const row = el('div', { class: 'var-row' }, [
        el('input', { type: 'text', value: v.name, readonly: 'true' }),
        el('select', { onchange: (e) => { v.scope = e.target.value; actions.onChange(); } }, [
          el('option', { value: 'local', text: 'local', selected: v.scope === 'local' ? 'true' : null }),
          el('option', { value: 'global', text: 'global', selected: v.scope === 'global' ? 'true' : null }),
        ]),
        el('button', { class: 'btn danger', text: 'Remove', onclick: () => { state.variables = state.variables.filter(x => x !== v); render(); actions.onChange(); } }),
      ]);
      list.appendChild(row);
    }
  }
  const addRow = el('div', { class: 'var-row' }, [
    el('input', { type: 'text', placeholder: 'variable name', id: 'newvar' }),
    el('select', { id: 'newvarscope' }, [el('option', { value: 'local', text: 'local' }), el('option', { value: 'global', text: 'global' })]),
    el('button', {
      class: 'btn primary', text: 'Add', onclick: () => {
        const name = document.getElementById('newvar').value.trim();
        const scope = document.getElementById('newvarscope').value;
        if (!name) return;
        if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)) { toast('Invalid name', 'error'); return; }
        if (state.variables.some(v => v.name === name)) { toast('Name already exists', 'error'); return; }
        state.variables.push({ name, scope });
        document.getElementById('newvar').value = '';
        render(); actions.onChange();
      },
    }),
  ]);
  m.body.append(list, el('div', { class: 'section-title', text: 'Add variable' }), addRow);
  render();
  return m;
}

export function openHelpModal() {
  const m = openModal({ title: 'BloxdScratch — Help & API Reference', wide: true });
  let html = `<p class="muted">BloxdScratch generates <b>Bloxd.io World Code</b>. Build logic with blocks, then copy the JavaScript into your world (press F8). Callbacks like <code class="inline">onPlayerJoin</code> and <code class="inline">tick</code> are wired automatically.</p>`;
  for (const g of CONFIRMED_API) {
    html += `<div class="section-title">${g.group}</div><ul class="api-list">`;
    for (const it of g.items) html += `<li><code class="inline">${it.replace(/</g, '&lt;')}</code></li>`;
    html += '</ul>';
  }
  html += '<div class="section-title">Important limits</div><ul class="api-list">';
  for (const n of API_NOTES) html += `<li>${n.replace(/</g, '&lt;')}</li>`;
  html += '</ul>';
  m.body.innerHTML = html;
  return m;
}

export function downloadText(text, filename) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: filename });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function readFileText(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsText(file);
  });
}
