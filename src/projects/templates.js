// ============================================================
// Starter templates. Each builds real, connected blocks using
// only verified Bloxd APIs so beginners get a working start.
// ============================================================
import { state } from '../state.js';

// ---- tiny block-building DSL ----
function blk(ws, type) { const b = ws.newBlock(type); b.initSvg(); return b; }
function setF(b, name, val) { if (b.getField(name)) b.setFieldValue(val, name); }
function txt(ws, s) { const b = blk(ws, 'bloxd_text_literal'); setF(b, 'TEXT', s); return b; }
function num(ws, n) { const b = blk(ws, 'bloxd_math_number'); setF(b, 'NUM', n); return b; }
function chain(blocks) {
  for (let i = 0; i < blocks.length - 1; i++) {
    blocks[i].nextConnection.connect(blocks[i + 1].previousConnection);
  }
  return blocks[0];
}
function inVal(parent, input, child) { parent.getInput(input).connection.connect(child.outputConnection); return parent; }
function inStmt(parent, input, child) { parent.getInput(input).connection.connect(child.previousConnection); return parent; }
function addVar(name, scope = 'global') {
  if (!state.variables.some(v => v.name === name)) state.variables.push({ name, scope });
}

function ctxVar(ws, name) {
  const b = blk(ws, 'bloxd_var_get');
  setF(b, 'VAR', name);
  return b;
}

// ---- templates ----
const TEMPLATES = [
  {
    id: 'welcome', name: 'Welcome Message', tag: 'events',
    desc: 'Greet every player when they join the world.',
    build(ws) {
      const join = blk(ws, 'bloxd_event_join');
      const sm = blk(ws, 'bloxd_send_message');
      setF(sm, 'COLOR', 'green');
      inVal(sm, 'TEXT', txt(ws, 'Welcome to my world!'));
      inVal(sm, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      join.nextConnection.connect(sm.previousConnection);
      return join;
    },
  },
  {
    id: 'join-system', name: 'Player Join System', tag: 'events',
    desc: 'Announce joins, heal players and give a starter item.',
    build(ws) {
      const join = blk(ws, 'bloxd_event_join');
      const bm = blk(ws, 'bloxd_ui_message');
      setF(bm, 'COLOR', 'gold');
      inVal(bm, 'TEXT', txt(ws, 'A new player joined the world!'));
      const give = blk(ws, 'bloxd_give_item');
      inVal(give, 'ITEM', txt(ws, 'Diamond Sword'));
      setF(give, 'COUNT', 1);
      inVal(give, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      const hp = blk(ws, 'bloxd_set_health');
      setF(hp, 'VALUE', 100);
      inVal(hp, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      chain([join, bm, give, hp]);
      return join;
    },
  },
  {
    id: 'coin-economy', name: 'Coin Economy', tag: 'variables',
    desc: 'A global coin counter that increases when players click.',
    build(ws) {
      addVar('coins', 'global');
      const join = blk(ws, 'bloxd_event_join');
      const set0 = blk(ws, 'bloxd_var_set');
      setF(set0, 'VAR', 'coins');
      inVal(set0, 'VALUE', num(ws, 0));
      const click = blk(ws, 'bloxd_event_click');
      const chg = blk(ws, 'bloxd_var_change');
      setF(chg, 'VAR', 'coins');
      inVal(chg, 'VALUE', num(ws, 1));
      const sm = blk(ws, 'bloxd_send_message');
      setF(sm, 'COLOR', 'gold');
      inVal(sm, 'TEXT', txt(ws, 'Coin collected!'));
      inVal(sm, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      chain([join, set0]);
      chain([click, chg, sm]);
      return join;
    },
  },
  {
    id: 'xp-leveling', name: 'XP & Leveling', tag: 'variables',
    desc: 'Gain XP on click and level up at 100.',
    build(ws) {
      addVar('xp', 'global');
      const join = blk(ws, 'bloxd_event_join');
      const set0 = blk(ws, 'bloxd_var_set');
      setF(set0, 'VAR', 'xp'); inVal(set0, 'VALUE', num(ws, 0));
      const click = blk(ws, 'bloxd_event_click');
      const chg = blk(ws, 'bloxd_var_change');
      setF(chg, 'VAR', 'xp'); inVal(chg, 'VALUE', num(ws, 10));
      const iff = blk(ws, 'bloxd_if');
      const gt = blk(ws, 'bloxd_greater');
      inVal(gt, 'A', ctxVar(ws, 'xp')); inVal(gt, 'B', num(ws, 100));
      inVal(iff, 'COND', gt);
      const lu = blk(ws, 'bloxd_send_message');
      setF(lu, 'COLOR', 'aqua'); inVal(lu, 'TEXT', txt(ws, 'Level up!'));
      inVal(lu, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      const reset = blk(ws, 'bloxd_var_set');
      setF(reset, 'VAR', 'xp'); inVal(reset, 'VALUE', num(ws, 0));
      chain([join, set0]);
      chain([click, chg, iff]);
      inStmt(iff, 'DO', chain([lu, reset]));
      return join;
    },
  },
  {
    id: 'custom-commands', name: 'Custom Commands', tag: 'text',
    desc: 'Respond to chat commands like !help.',
    build(ws) {
      const chat = blk(ws, 'bloxd_event_chat');
      const iff = blk(ws, 'bloxd_if');
      const eq = blk(ws, 'bloxd_equals');
      inVal(eq, 'A', blk(ws, 'bloxd_ctx_message'));
      inVal(eq, 'B', txt(ws, '!help'));
      inVal(iff, 'COND', eq);
      const bm = blk(ws, 'bloxd_ui_message');
      setF(bm, 'COLOR', 'aqua');
      inVal(bm, 'TEXT', txt(ws, 'Commands: !shop  !tp  !help'));
      chain([chat, iff]);
      inStmt(iff, 'DO', bm);
      return chat;
    },
  },
  {
    id: 'minigame', name: 'Minigame Framework', tag: 'events',
    desc: 'Spawn players at a start point and respawn them there.',
    build(ws) {
      const join = blk(ws, 'bloxd_event_join');
      const tp = blk(ws, 'bloxd_teleport_player');
      inVal(tp, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      inVal(tp, 'X', num(ws, 0)); inVal(tp, 'Y', num(ws, 20)); inVal(tp, 'Z', num(ws, 0));
      const hp = blk(ws, 'bloxd_set_health');
      setF(hp, 'VALUE', 100); inVal(hp, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      const sm = blk(ws, 'bloxd_send_message');
      setF(sm, 'COLOR', 'green'); inVal(sm, 'TEXT', txt(ws, 'Game started! Good luck.'));
      inVal(sm, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      const resp = blk(ws, 'bloxd_event_respawn');
      const rtp = blk(ws, 'bloxd_teleport_player');
      inVal(rtp, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      inVal(rtp, 'X', num(ws, 0)); inVal(rtp, 'Y', num(ws, 20)); inVal(rtp, 'Z', num(ws, 0));
      chain([join, tp, hp, sm]);
      chain([resp, rtp]);
      return join;
    },
  },
  {
    id: 'pvp', name: 'PvP System', tag: 'player',
    desc: 'Equip players and add a jump pad on click.',
    build(ws) {
      const join = blk(ws, 'bloxd_event_join');
      const hp = blk(ws, 'bloxd_set_health');
      setF(hp, 'VALUE', 100); inVal(hp, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      const give = blk(ws, 'bloxd_give_item');
      inVal(give, 'ITEM', txt(ws, 'Iron Sword')); setF(give, 'COUNT', 1);
      inVal(give, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      const click = blk(ws, 'bloxd_event_click');
      const vel = blk(ws, 'bloxd_apply_velocity');
      inVal(vel, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      inVal(vel, 'X', num(ws, 0)); inVal(vel, 'Y', num(ws, 9)); inVal(vel, 'Z', num(ws, 0));
      chain([join, hp, give]);
      chain([click, vel]);
      return join;
    },
  },
  {
    id: 'parkour', name: 'Parkour System', tag: 'world',
    desc: 'Teleport players to the next checkpoint when they click.',
    build(ws) {
      const join = blk(ws, 'bloxd_event_join');
      const tp = blk(ws, 'bloxd_teleport_player');
      inVal(tp, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      inVal(tp, 'X', num(ws, 0)); inVal(tp, 'Y', num(ws, 10)); inVal(tp, 'Z', num(ws, 0));
      const click = blk(ws, 'bloxd_event_click');
      const tp2 = blk(ws, 'bloxd_teleport_player');
      inVal(tp2, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      inVal(tp2, 'X', num(ws, 0)); inVal(tp2, 'Y', num(ws, 40)); inVal(tp2, 'Z', num(ws, 0));
      chain([join, tp]);
      chain([click, tp2]);
      return join;
    },
  },
  {
    id: 'shop', name: 'Shop System', tag: 'variables',
    desc: 'A !buy command that spends coins for an item.',
    build(ws) {
      addVar('coins', 'global');
      const chat = blk(ws, 'bloxd_event_chat');
      const iff = blk(ws, 'bloxd_if');
      const eq = blk(ws, 'bloxd_equals');
      inVal(eq, 'A', blk(ws, 'bloxd_ctx_message')); inVal(eq, 'B', txt(ws, '!buy'));
      inVal(iff, 'COND', eq);
      const iff2 = blk(ws, 'bloxd_if');
      const gt = blk(ws, 'bloxd_greater');
      inVal(gt, 'A', ctxVar(ws, 'coins')); inVal(gt, 'B', num(ws, 9));
      inVal(iff2, 'COND', gt);
      const give = blk(ws, 'bloxd_give_item');
      inVal(give, 'ITEM', txt(ws, 'Diamond')); setF(give, 'COUNT', 1);
      inVal(give, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      const chg = blk(ws, 'bloxd_var_change');
      setF(chg, 'VAR', 'coins'); inVal(chg, 'VALUE', num(ws, -10));
      const sm = blk(ws, 'bloxd_send_message');
      setF(sm, 'COLOR', 'green'); inVal(sm, 'TEXT', txt(ws, 'Bought a diamond!'));
      inVal(sm, 'PLAYER', blk(ws, 'bloxd_ctx_player'));
      chain([chat, iff]);
      inStmt(iff, 'DO', chain([iff2, give, chg, sm]));
      return chat;
    },
  },
  {
    id: 'leaderboard', name: 'Leaderboard', tag: 'variables',
    desc: 'Track a score and broadcast it every tick.',
    build(ws) {
      addVar('score', 'global');
      const click = blk(ws, 'bloxd_event_click');
      const chg = blk(ws, 'bloxd_var_change');
      setF(chg, 'VAR', 'score'); inVal(chg, 'VALUE', num(ws, 1));
      const tick = blk(ws, 'bloxd_event_tick');
      const bm = blk(ws, 'bloxd_ui_message');
      setF(bm, 'COLOR', 'gold');
      const fmt = blk(ws, 'bloxd_text_format');
      inVal(fmt, 'A', txt(ws, 'Top score: ')); inVal(fmt, 'B', ctxVar(ws, 'score')); inVal(fmt, 'C', txt(ws, ' points'));
      inVal(bm, 'TEXT', fmt);
      chain([click, chg]);
      chain([tick, bm]);
      return click;
    },
  },
];

export function getTemplates() { return TEMPLATES; }
export function getTemplate(id) { return TEMPLATES.find(t => t.id === id) || null; }
