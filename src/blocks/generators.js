// ============================================================
// BloxdScratch code generators.
// Each generator: (block, ctx) => string
//   ctx.value(name, default)  -> expression for a connected value block
//   ctx.statement(name)       -> indented code for a statement input
//   ctx.field(name)           -> raw field value
//   ctx.fieldText(name)       -> field value as string
//   ctx.indent(code)          -> indent every line by the current pad
//   ctx.compiler              -> the compiler instance (scope, warnings)
// Reporters return an EXPRESSION (no trailing newline).
// Statements return code WITHOUT a trailing newline (compiler joins).
// ============================================================
import { getVariable } from '../state.js';

export function indent(code, pad = '  ') {
  if (!code) return '';
  return code.split('\n').map(l => (l ? pad + l : '')).join('\n');
}
function quote(s) { return JSON.stringify(String(s)); }

function playerDefault(ctx, name) { return ctx.value(name, 'playerId'); }

export const GENERATORS = {
  // ---------- PLAYER ----------
  bloxd_player_name: (b, c) => `api.getEntityName(${playerDefault(c, 'PLAYER')})`,
  bloxd_player_position: (b, c) => `api.getPosition(${playerDefault(c, 'PLAYER')})`,
  bloxd_player_health: (b, c) => `api.getHealth(${playerDefault(c, 'PLAYER')})`,
  bloxd_player_inventory: (b, c) => `api.getInventory(${playerDefault(c, 'PLAYER')})`,
  bloxd_player_level: (b, c) => `(undefined /* player level: no confirmed Bloxd API */)`,

  bloxd_teleport_player: (b, c) => `api.setPosition(${playerDefault(c, 'PLAYER')}, ${c.value('X', '0')}, ${c.value('Y', '0')}, ${c.value('Z', '0')});`,
  bloxd_give_item: (b, c) => `api.giveItem(${playerDefault(c, 'PLAYER')}, ${c.value('ITEM', '""')}, ${c.value('COUNT', '1')});`,
  bloxd_remove_item: (b, c) => `api.removeItem(${playerDefault(c, 'PLAYER')}, ${c.value('ITEM', '""')}, ${c.value('COUNT', '1')});`,
  bloxd_set_health: (b, c) => `api.setHealth(${playerDefault(c, 'PLAYER')}, ${c.value('VALUE', '0')});`,
  bloxd_apply_velocity: (b, c) => `api.setVelocity(${playerDefault(c, 'PLAYER')}, ${c.value('X', '0')}, ${c.value('Y', '0')}, ${c.value('Z', '0')});`,
  bloxd_set_player_model: (b, c) => `api.setPlayerPose(${playerDefault(c, 'PLAYER')}, "${c.field('MODEL')}");`,
  bloxd_send_message: (b, c) => `api.sendMessage(${playerDefault(c, 'PLAYER')}, ${c.value('TEXT', '""')}, { color: "${c.field('COLOR')}" });`,
  bloxd_set_player_title: (b, c) => `// [Unsupported] set player title — no confirmed Bloxd API`,
  bloxd_set_name_tag: (b, c) => `// [Unsupported] set name tag — no confirmed Bloxd API`,

  // ---------- WORLD ----------
  bloxd_get_block: (b, c) => `api.getBlock(${c.value('X', '0')}, ${c.value('Y', '0')}, ${c.value('Z', '0')})`,
  bloxd_set_block: (b, c) => `api.setBlock(${c.value('X', '0')}, ${c.value('Y', '0')}, ${c.value('Z', '0')}, "${c.field('BLOCK')}");`,
  bloxd_break_block: (b, c) => `api.setBlock(${c.value('X', '0')}, ${c.value('Y', '0')}, ${c.value('Z', '0')}, "Air");`,
  bloxd_place_block: (b, c) => `api.setBlock(${c.value('X', '0')}, ${c.value('Y', '0')}, ${c.value('Z', '0')}, "${c.field('BLOCK')}");`,
  bloxd_check_block_coords: (b, c) => `(api.getBlock(${c.value('X', '0')}, ${c.value('Y', '0')}, ${c.value('Z', '0')}) === "${c.field('BLOCK')}")`,
  bloxd_get_nearby_players: () => `api.getPlayerIds()`,
  bloxd_get_biome: () => `(undefined /* biome: no confirmed Bloxd API */)`,
  bloxd_get_time: () => `(undefined /* world time: no confirmed Bloxd API */)`,
  bloxd_set_time: (b, c) => `// [Unsupported] set world time — no confirmed Bloxd API`,
  bloxd_create_explosion: (b, c) => `// [Unsupported] create explosion — no confirmed Bloxd API`,
  bloxd_spawn_entity: (b, c) => `// [Unsupported] spawn entity — no confirmed Bloxd API`,
  bloxd_ui_scoreboard: (b, c) => `// [Unsupported] scoreboard — no confirmed Bloxd API`,

  // ---------- LOGIC ----------
  bloxd_if: (b, c) => {
    const do_ = c.statement('DO');
    return `if (${c.value('COND', 'false')}) {\n${indent(do_)}\n}`;
  },
  bloxd_ifelse: (b, c) => {
    const do_ = c.statement('DO');
    const els = c.statement('ELSE');
    return `if (${c.value('COND', 'false')}) {\n${indent(do_)}\n} else {\n${indent(els)}\n}`;
  },
  bloxd_equals: (b, c) => `(${c.value('A', '0')} === ${c.value('B', '0')})`,
  bloxd_notequals: (b, c) => `(${c.value('A', '0')} !== ${c.value('B', '0')})`,
  bloxd_greater: (b, c) => `(${c.value('A', '0')} > ${c.value('B', '0')})`,
  bloxd_less: (b, c) => `(${c.value('A', '0')} < ${c.value('B', '0')})`,
  bloxd_and: (b, c) => `(${c.value('A', 'true')} && ${c.value('B', 'true')})`,
  bloxd_or: (b, c) => `(${c.value('A', 'false')} || ${c.value('B', 'false')})`,
  bloxd_not: (b, c) => `(!${c.value('A', 'false')})`,
  bloxd_boolean: (b, c) => String(c.field('VAL')),
  bloxd_is_alive: (b, c) => `api.isAlive(${playerDefault(c, 'PLAYER')})`,

  // ---------- LOOPS ----------
  bloxd_repeat: (b, c) => {
    const prev = c.compiler.scope; c.compiler.scope = { ...prev, loopDepth: prev.loopDepth + 1 };
    const lv = 'i' + (c.compiler.loop.n++);
    const do_ = c.statement('DO');
    c.compiler.scope = prev;
    return `for (let ${lv} = 0; ${lv} < ${c.value('TIMES', '1')}; ${lv}++) {\n${indent(do_)}\n}`;
  },
  bloxd_repeat_forever: (b, c) => {
    const prev = c.compiler.scope; c.compiler.scope = { ...prev, loopDepth: prev.loopDepth + 1 };
    const do_ = c.statement('DO');
    c.compiler.scope = prev;
    return `while (true) {\n${indent(do_)}\n}`;
  },
  bloxd_repeat_until: (b, c) => {
    const prev = c.compiler.scope; c.compiler.scope = { ...prev, loopDepth: prev.loopDepth + 1 };
    const do_ = c.statement('DO');
    c.compiler.scope = prev;
    return `while (!(${c.value('COND', 'false')})) {\n${indent(do_)}\n}`;
  },
  bloxd_for_each_player: (b, c) => {
    const prev = c.compiler.scope; c.compiler.scope = { ...prev, loopDepth: prev.loopDepth + 1 };
    const pv = (c.fieldText('PVAR') || 'pid').replace(/[^A-Za-z0-9_$]/g, '') || 'pid';
    const do_ = c.statement('DO');
    c.compiler.scope = prev;
    return `for (const ${pv} of api.getPlayerIds()) {\n${indent(do_)}\n}`;
  },
  bloxd_for_each_item: (b, c) => {
    const prev = c.compiler.scope; c.compiler.scope = { ...prev, loopDepth: prev.loopDepth + 1 };
    const iv = (c.fieldText('IVAR') || 'item').replace(/[^A-Za-z0-9_$]/g, '') || 'item';
    const do_ = c.statement('DO');
    c.compiler.scope = prev;
    return `for (const ${iv} of ${c.value('LIST', '[]')}) {\n${indent(do_)}\n}`;
  },
  bloxd_loop_break: (b, c) => {
    if (c.compiler.scope.loopDepth <= 0) c.compiler.error(b, '“stop this loop” must be inside a loop.');
    return `break;`;
  },
  bloxd_loop_continue: (b, c) => {
    if (c.compiler.scope.loopDepth <= 0) c.compiler.error(b, '“skip to next loop” must be inside a loop.');
    return `continue;`;
  },

  // ---------- VARIABLES ----------
  bloxd_var_set: (b, c) => {
    const name = c.field('VAR');
    if (!name) return `// (select a variable)`;
    const v = getVariable(name);
    const ref = !v || v.scope === 'global' ? `globalThis.${name}` : name;
    return `${ref} = ${c.value('VALUE', '0')};`;
  },
  bloxd_var_change: (b, c) => {
    const name = c.field('VAR');
    if (!name) return `// (select a variable)`;
    const v = getVariable(name);
    const ref = !v || v.scope === 'global' ? `globalThis.${name}` : name;
    return `${ref} += ${c.value('VALUE', '1')};`;
  },
  bloxd_var_get: (b, c) => {
    const name = c.field('VAR');
    if (!name) return `undefined`;
    const v = getVariable(name);
    return !v || v.scope === 'global' ? `globalThis.${name}` : name;
  },
  bloxd_pvar_set: (b, c) => {
    const name = c.fieldText('NAME') || 'score';
    const p = playerDefault(c, 'PLAYER');
    return `globalThis.__pvars[${p}] = globalThis.__pvars[${p}] || {};\nglobalThis.__pvars[${p}]["${name}"] = ${c.value('VALUE', '0')};`;
  },
  bloxd_pvar_get: (b, c) => {
    const name = c.fieldText('NAME') || 'score';
    const p = playerDefault(c, 'PLAYER');
    return `(globalThis.__pvars && globalThis.__pvars[${p}] && globalThis.__pvars[${p}]["${name}"])`;
  },

  // ---------- MATH ----------
  bloxd_math_add: (b, c) => `(${c.value('A', '0')} + ${c.value('B', '0')})`,
  bloxd_math_sub: (b, c) => `(${c.value('A', '0')} - ${c.value('B', '0')})`,
  bloxd_math_mul: (b, c) => `(${c.value('A', '0')} * ${c.value('B', '0')})`,
  bloxd_math_div: (b, c) => `(${c.value('A', '0')} / ${c.value('B', '0')})`,
  bloxd_math_random: (b, c) => `Math.floor(Math.random() * ((${c.value('B', '1')}) - (${c.value('A', '0')}) + 1)) + (${c.value('A', '0')})`,
  bloxd_math_round: (b, c) => `Math.round(${c.value('A', '0')})`,
  bloxd_math_abs: (b, c) => `Math.abs(${c.value('A', '0')})`,
  bloxd_math_clamp: (b, c) => `Math.max(${c.value('MIN', '0')}, Math.min(${c.value('MAX', '100')}, ${c.value('V', '0')}))`,
  bloxd_math_min: (b, c) => `Math.min(${c.value('A', '0')}, ${c.value('B', '0')})`,
  bloxd_math_max: (b, c) => `Math.max(${c.value('A', '0')}, ${c.value('B', '0')})`,
  bloxd_math_number: (b, c) => String(c.field('NUM')),

  // ---------- TEXT ----------
  bloxd_text_join: (b, c) => `(${c.value('A', '""')} + ${c.value('B', '""')})`,
  bloxd_text_length: (b, c) => `String(${c.value('A', '""')}).length`,
  bloxd_text_to_number: (b, c) => `Number(${c.value('A', '0')})`,
  bloxd_text_to_string: (b, c) => `String(${c.value('A', '0')})`,
  bloxd_text_format: (b, c) => `(${c.value('A', '""')} + ${c.value('B', '""')} + ${c.value('C', '""')})`,
  bloxd_text_literal: (b, c) => quote(c.fieldText('TEXT')),

  // ---------- FUNCTIONS ----------
  bloxd_func_call: (b, c) => {
    const name = c.field('FUNC');
    if (!name) return `// (select a function)`;
    return `${name}(${c.value('A0', 'null')}, ${c.value('A1', 'null')}, ${c.value('A2', 'null')});`;
  },
  bloxd_arg: (b, c) => String(c.field('ARG')),
  bloxd_func_return: (b, c) => {
    if (!c.compiler.scope.inFunction) c.compiler.error(b, '“return” can only be used inside a function definition.');
    return `return ${c.value('VALUE', 'null')};`;
  },

  // ---------- TIMERS (unsupported stubs) ----------
  bloxd_timer_start: (b, c) => `// [Unsupported] timer start — Bloxd has no setTimeout; implement with tick accumulation`,
  bloxd_timer_stop: (b, c) => `// [Unsupported] timer stop — Bloxd has no setTimeout`,
  bloxd_delay: (b, c) => `// [Unsupported] wait — Bloxd code runs synchronously; restructure with tick`,
  bloxd_repeat_interval: (b, c) => `// [Unsupported] interval — Bloxd has no setInterval; implement with tick`,
  bloxd_countdown: (b, c) => `// [Unsupported] countdown — Bloxd has no timers; implement with tick`,

  // ---------- UI ----------
  bloxd_ui_message: (b, c) => `api.broadcastMessage(${c.value('TEXT', '""')}, { color: "${c.field('COLOR')}" });`,
  bloxd_ui_actionbar: (b, c) => `api.sendFlyingMiddleMessage(${playerDefault(c, 'PLAYER')}, [${c.value('TEXT', '""')}], 100);`,
  bloxd_ui_notification: (b, c) => `api.sendFlyingMiddleMessage(${playerDefault(c, 'PLAYER')}, [${c.value('TEXT', '""')}], 100);`,
  bloxd_ui_element: (b, c) => `api.setClientOption(${playerDefault(c, 'PLAYER')}, "${c.field('OPTION')}", ${c.value('VALUE', 'null')});`,
  bloxd_ui_dialogue: (b, c) => `api.setClientOption(${playerDefault(c, 'PLAYER')}, "dialogue", { line: ${c.value('LINE', '""')}, speakerName: ${c.value('SPEAKER', '""')}, voice: "regular" });`,

  // ---------- CONTEXT REPORTERS ----------
  bloxd_ctx_player: () => 'playerId',
  bloxd_ctx_message: () => 'message',
  bloxd_ctx_thispos: () => 'thisPos',
  bloxd_ctx_myid: () => 'myId',
  bloxd_ctx_ms: () => 'ms',
  bloxd_ctx_api: () => 'api',
  bloxd_ctx_players: () => 'api.getPlayerIds()',

  // ---------- CUSTOM JAVASCRIPT ----------
  bloxd_custom_js: (b, c) => c.indent(c.fieldText('CODE')),
};
