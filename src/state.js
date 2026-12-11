// Shared application state hub. Variable + function metadata live here so that
// block dropdowns (which read these via live functions) and the generator stay
// in sync without circular imports.

export const state = {
  project: null, // { id, name, customCode, createdAt, updatedAt, thumbnail }
  variables: [], // [{ name, scope: 'local' | 'global' }]
  functions: {}, // name -> { params: string[] }
  workspace: null,
};

export function addVariable(name, scope = 'local') {
  name = (name || '').trim();
  if (!name) return { ok: false, error: 'Name is required.' };
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)) return { ok: false, error: 'Use letters, digits, _ or $ (cannot start with a digit).' };
  if (state.variables.some(v => v.name === name)) return { ok: false, error: 'A variable with that name already exists.' };
  state.variables.push({ name, scope });
  return { ok: true };
}

export function removeVariable(name) {
  state.variables = state.variables.filter(v => v.name !== name);
}

export function getVariable(name) {
  return state.variables.find(v => v.name === name) || null;
}

// Live dropdown options for variable blocks.
export function varOptions() {
  if (!state.variables.length) return [['(no variables yet)', '']];
  return state.variables.map(v => [v.name, v.name]);
}

// Rebuild the functions map by scanning bloxd_func_def blocks in the workspace.
export function syncFunctions(workspace) {
  const map = {};
  if (workspace) {
    for (const block of workspace.getBlocksByType('bloxd_func_def', false)) {
      const name = block.getFieldValue('NAME') || '';
      const count = Math.max(0, Math.min(3, parseInt(block.getFieldValue('PARAMS'), 10) || 0));
      const params = [];
      for (let i = 0; i < count; i++) params.push('p' + i);
      if (name) map[name] = { params };
    }
  }
  state.functions = map;
  return map;
}

export function funcOptions() {
  const names = Object.keys(state.functions);
  if (!names.length) return [['(define a function first)', '']];
  return names.map(n => [n, n]);
}
