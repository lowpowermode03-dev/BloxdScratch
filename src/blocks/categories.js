// Block category metadata. Colours use a coherent, professional palette.
export const CATEGORIES = [
  { id: 'events',   name: 'Events',   color: '#ef5350', desc: 'World Code event callbacks (tick, onPlayerJoin, …)' },
  { id: 'player',   name: 'Player',   color: '#42a5f5', desc: 'Read and modify players: position, health, items, messages' },
  { id: 'world',    name: 'World',    color: '#66bb6a', desc: 'Read and write blocks, queries, explosions, entities' },
  { id: 'logic',    name: 'Logic',    color: '#ffa726', desc: 'Conditions, comparisons and boolean operators' },
  { id: 'loops',    name: 'Loops',    color: '#ab47bc', desc: 'Repeat, for-each and while loops' },
  { id: 'vars',     name: 'Variables', color: '#ffca28', desc: 'Create, set, change and read variables' },
  { id: 'math',     name: 'Math',     color: '#26c6da', desc: 'Arithmetic and number helpers' },
  { id: 'text',     name: 'Text',     color: '#26a69a', desc: 'Join, length and conversion of text' },
  { id: 'functions', name: 'Functions', color: '#ec407a', desc: 'Define and call your own custom functions' },
  { id: 'timers',   name: 'Timers',   color: '#78909c', desc: 'Delays and intervals (custom — Bloxd has no timers)' },
  { id: 'ui',       name: 'UI',       color: '#5c6bc0', desc: 'Messages, action bar, scoreboard and notifications' },
  { id: 'custom',   name: 'Custom',   color: '#cfcfcf', desc: 'Raw JavaScript and advanced blocks' },
];

export const CATEGORY_COLOR = Object.fromEntries(CATEGORIES.map(c => [c.id, c.color]));
export const CATEGORY_NAME = Object.fromEntries(CATEGORIES.map(c => [c.id, c.name]));
