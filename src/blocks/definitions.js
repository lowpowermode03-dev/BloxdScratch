// ============================================================
// BloxdScratch block definitions.
// Each entry: { type, category, desc, keywords, apiStatus, helpUrl, def }
// `def` is a standard Blockly JSON block definition. `registerBlocks()`
// assigns the category colour and registers them with Blockly.
// ============================================================
import { CATEGORY_COLOR } from './categories.js';
import { varOptions, funcOptions } from '../state.js';

const BLOCK_NAMES = [
  ['Stone', 'Stone'], ['Grass Block', 'Grass Block'], ['Dirt', 'Dirt'], ['Wood', 'Wood'],
  ['Plank', 'Plank'], ['Glass', 'Glass'], ['Sand', 'Sand'], ['Brick', 'Brick'],
  ['Bedrock', 'Bedrock'], ['Cobblestone', 'Cobblestone'], ['Obsidian', 'Obsidian'],
  ['Snow', 'Snow'], ['Ice', 'Ice'], ['Water', 'Water'], ['Lava', 'Lava'],
  ['Block of Gold', 'Block of Gold'], ['Diamond Block', 'Diamond Block'], ['Air', 'Air'],
];
const POSES = ['normal', 'zombie', 'driving', 'wizard', 'sit', 'crouch', 'wave', 'point', 'cheer', 'dance', 'sleep', 'chicken', 'skeleton'];
const COLORS = ['white', 'gray', 'darkgray', 'black', 'red', 'gold', 'yellow', 'green', 'aqua', 'blue', 'lightpurple', 'pink', 'orange'];
const CLIENT_OPTS = ['speedMultiplier', 'dialogue', 'noclip', 'canEditCode', 'hideNameTag', 'fov', 'renderDistance', 'thirdPerson'];
const KEYS = ['w', 'a', 's', 'd', 'space', 'shift', 'e', 'f', 'jump'];

// shorthand builders ---------------------------------------------------------
const ev = (type, message0, desc, status = 'confirmed', extra = {}) => ({
  type, category: 'events', desc, keywords: (extra.keywords || []), apiStatus: status,
  helpUrl: 'https://bloxd.io/docs/callbacks',
  def: { type, message0, nextStatement: null, colour: CATEGORY_COLOR.events, tooltip: desc, ...extra.def },
});
const st = (type, message0, args0, desc, status = 'confirmed', extra = {}) => ({
  type, category: 'player', desc, keywords: (extra.keywords || []), apiStatus: status,
  helpUrl: 'https://bloxd.io/docs/',
  def: { type, message0, args0, previousStatement: null, nextStatement: null, colour: CATEGORY_COLOR.player, tooltip: desc, inputsInline: true, ...extra.def },
});
const rep = (type, category, color, message0, args0, desc, status = 'confirmed', extra = {}) => ({
  type, category, desc, keywords: (extra.keywords || []), apiStatus: status,
  helpUrl: 'https://bloxd.io/docs/',
  def: { type, message0, args0, output: null, colour: color, tooltip: desc, inputsInline: true, ...extra.def },
});

export const BLOCKS = [
  // ===================== EVENTS =====================
  ev('bloxd_event_join', 'when player joins', 'Runs when a player enters the lobby. Provides playerId.'),
  ev('bloxd_event_leave', 'when player leaves', 'Runs when a player leaves. Provides playerId.'),
  ev('bloxd_event_chat', 'when player chats', 'Runs when a player sends a chat message. Provides playerId and message.', 'confirmed', { keywords: ['chat', 'message', 'say'] }),
  ev('bloxd_event_click', 'when player clicks', 'Runs when a player clicks (onPlayerClick). Provides playerId.', 'confirmed', { keywords: ['click', 'interact'] }),
  ev('bloxd_event_jump', 'when player jumps', 'Runs when a player jumps (onPlayerJump). Provides playerId.', 'confirmed', { keywords: ['jump'] }),
  ev('bloxd_event_respawn', 'when player requests respawn', 'Runs when a player asks to respawn (onRespawnRequest).', 'confirmed', { keywords: ['respawn', 'death'] }),
  ev('bloxd_event_changeblock', 'when player changes block', 'Runs when a player places/breaks a block (onPlayerChangeBlock).', 'confirmed', { keywords: ['block', 'place', 'break', 'change'] }),
  ev('bloxd_event_close', 'when world closes', 'Runs when the lobby shuts down (onClose).', 'confirmed', { keywords: ['close', 'shutdown'] }),
  ev('bloxd_event_tick', 'every game tick', 'Runs 20 times per second (tick). Provides ms since last tick.', 'confirmed', { keywords: ['tick', 'loop', 'frame'] }),
  ev('bloxd_event_damaged', 'when player takes damage', 'Runs when a player is damaged. Provides playerId, damage, attackerId.', 'uncertain', { keywords: ['damage', 'hurt'] }),
  ev('bloxd_event_dies', 'when player dies', 'Runs when a player dies. NOT a confirmed Bloxd callback — generates a stub + warning.', 'unsupported', { keywords: ['die', 'death'] }),
  ev('bloxd_event_moves', 'when player moves', 'Runs when a player moves. NOT a confirmed Bloxd callback — generates a stub + warning.', 'unsupported', { keywords: ['move', 'walk'] }),
  ev('bloxd_event_interact', 'when a player interacts', 'Runs on interaction. NOT a confirmed callback — generates a stub + warning.', 'unsupported', { keywords: ['interact'] }),
  ev('bloxd_event_key', 'when player presses key', 'Runs when a key is pressed. NOT a confirmed callback — generates a stub + warning.', 'unsupported', { keywords: ['key', 'press'] }),
  ev('bloxd_event_start', 'when game starts (on load)', 'Top-level statements run once when World Code initialises.', 'confirmed', { keywords: ['start', 'init', 'load'] }),

  // ===================== PLAYER =====================
  rep('bloxd_player_name', 'player', CATEGORY_COLOR.player, 'name of player %1', [{ type: 'input_value', name: 'PLAYER', check: null }], 'Player display name (api.getEntityName).', 'confirmed', { keywords: ['name', 'username'] }),
  rep('bloxd_player_position', 'player', CATEGORY_COLOR.player, 'position of player %1', [{ type: 'input_value', name: 'PLAYER', check: null }], 'Player [x,y,z] position (api.getPosition).', 'confirmed', { keywords: ['position', 'coords', 'xyz'] }),
  rep('bloxd_player_health', 'player', CATEGORY_COLOR.player, 'health of player %1', [{ type: 'input_value', name: 'PLAYER', check: null }], 'Player health (api.getHealth).', 'confirmed', { keywords: ['health', 'hp', 'life'] }),
  rep('bloxd_player_inventory', 'player', CATEGORY_COLOR.player, 'inventory of player %1', [{ type: 'input_value', name: 'PLAYER', check: null }], 'Player inventory. API not in the official reference — verify before use.', 'uncertain', { keywords: ['inventory', 'items'] }),
  rep('bloxd_player_level', 'player', CATEGORY_COLOR.player, 'level of player %1', [{ type: 'input_value', name: 'PLAYER', check: null }], 'Player level. NOT a confirmed API — generates a stub + warning.', 'unsupported', { keywords: ['level', 'xp'] }),
  st('bloxd_teleport_player', 'teleport player %1 to x:%2 y:%3 z:%4', [
    { type: 'input_value', name: 'PLAYER', check: null },
    { type: 'input_value', name: 'X', check: null }, { type: 'input_value', name: 'Y', check: null }, { type: 'input_value', name: 'Z', check: null },
  ], 'Teleport a player (api.setPosition).', 'confirmed', { keywords: ['teleport', 'position', 'move'] }),
  st('bloxd_give_item', 'give player %1 item %2 x%3', [
    { type: 'input_value', name: 'PLAYER', check: null },
    { type: 'input_value', name: 'ITEM', check: null },
    { type: 'input_value', name: 'COUNT', check: null },
  ], 'Give an item to a player (api.giveItem).', 'confirmed', { keywords: ['give', 'item', 'grant'] }),
  st('bloxd_remove_item', 'remove item %2 from player %1', [
    { type: 'input_value', name: 'PLAYER', check: null },
    { type: 'input_value', name: 'ITEM', check: null },
    { type: 'input_value', name: 'COUNT', check: null },
  ], 'Remove an item from a player. API not in official reference — verify.', 'uncertain', { keywords: ['remove', 'take', 'item'] }),
  st('bloxd_set_health', 'set health of player %1 to %2', [
    { type: 'input_value', name: 'PLAYER', check: null }, { type: 'input_value', name: 'VALUE', check: null },
  ], 'Set a player health (api.setHealth).', 'confirmed', { keywords: ['health', 'set', 'hp'] }),
  st('bloxd_apply_velocity', 'apply velocity to player %1 x:%2 y:%3 z:%4', [
    { type: 'input_value', name: 'PLAYER', check: null },
    { type: 'input_value', name: 'X', check: null }, { type: 'input_value', name: 'Y', check: null }, { type: 'input_value', name: 'Z', check: null },
  ], 'Set a player velocity (api.setVelocity).', 'confirmed', { keywords: ['velocity', 'speed', 'launch', 'push'] }),
  st('bloxd_set_player_model', 'set model of player %1 to %2', [
    { type: 'input_value', name: 'PLAYER', check: null },
    { type: 'field_dropdown', name: 'MODEL', options: POSES.map(p => [p, p]) },
  ], 'Change a player pose/model (api.setPlayerPose).', 'confirmed', { keywords: ['model', 'pose', 'skin', 'zombie'] }),
  st('bloxd_send_message', 'send message %1 to player %2 (%3)', [
    { type: 'input_value', name: 'TEXT', check: null },
    { type: 'input_value', name: 'PLAYER', check: null },
    { type: 'field_dropdown', name: 'COLOR', options: COLORS.map(c => [c, c]) },
  ], 'Send a private message to a player (api.sendMessage).', 'confirmed', { keywords: ['message', 'send', 'tell', 'chat'] }),
  st('bloxd_set_player_title', 'set title of player %1 to %2', [
    { type: 'input_value', name: 'PLAYER', check: null }, { type: 'input_value', name: 'TITLE', check: null },
  ], 'Set a player title. NOT a confirmed API — generates a stub + warning.', 'unsupported', { keywords: ['title', 'name tag'] }),
  st('bloxd_set_name_tag', 'set name tag of player %1 to %2', [
    { type: 'input_value', name: 'PLAYER', check: null }, { type: 'input_value', name: 'TAG', check: null },
  ], 'Set a player name tag. NOT a confirmed API — generates a stub + warning.', 'unsupported', { keywords: ['nametag', 'tag'] }),

  // ===================== WORLD =====================
  rep('bloxd_get_block', 'world', CATEGORY_COLOR.world, 'block at x:%1 y:%2 z:%3', [
    { type: 'input_value', name: 'X', check: null }, { type: 'input_value', name: 'Y', check: null }, { type: 'input_value', name: 'Z', check: null },
  ], 'Get the block name at coordinates (api.getBlock).', 'confirmed', { keywords: ['block', 'get', 'read'] }),
  st('bloxd_set_block', 'set block at x:%1 y:%2 z:%3 to %4', [
    { type: 'input_value', name: 'X', check: null }, { type: 'input_value', name: 'Y', check: null }, { type: 'input_value', name: 'Z', check: null },
    { type: 'field_dropdown', name: 'BLOCK', options: BLOCK_NAMES },
  ], 'Set a block (api.setBlock).', 'confirmed', { keywords: ['block', 'set', 'place'] }),
  st('bloxd_break_block', 'break block at x:%1 y:%2 z:%3', [
    { type: 'input_value', name: 'X', check: null }, { type: 'input_value', name: 'Y', check: null }, { type: 'input_value', name: 'Z', check: null },
  ], 'Remove a block by setting it to Air.', 'confirmed', { keywords: ['break', 'remove', 'air'] }),
  st('bloxd_place_block', 'place block %4 at x:%1 y:%2 z:%3', [
    { type: 'input_value', name: 'X', check: null }, { type: 'input_value', name: 'Y', check: null }, { type: 'input_value', name: 'Z', check: null },
    { type: 'field_dropdown', name: 'BLOCK', options: BLOCK_NAMES },
  ], 'Place a block (api.setBlock).', 'confirmed', { keywords: ['place', 'block', 'set'] }),
  rep('bloxd_get_biome', 'world', CATEGORY_COLOR.world, 'biome at x:%1 z:%2', [
    { type: 'input_value', name: 'X', check: null }, { type: 'input_value', name: 'Z', check: null },
  ], 'Get biome. NOT a confirmed API — generates a stub + warning.', 'unsupported', { keywords: ['biome'] }),
  rep('bloxd_get_time', 'world', CATEGORY_COLOR.world, 'current world time', [], 'Get world time. NOT a confirmed API — generates a stub + warning.', 'unsupported', { keywords: ['time', 'clock'] }),
  st('bloxd_set_time', 'set world time to %1', [{ type: 'input_value', name: 'VALUE', check: null }], 'Set world time. NOT a confirmed API — generates a stub + warning.', 'unsupported', { keywords: ['time', 'set'] }),
  st('bloxd_create_explosion', 'create explosion at x:%1 y:%2 z:%3 radius %4', [
    { type: 'input_value', name: 'X', check: null }, { type: 'input_value', name: 'Y', check: null }, { type: 'input_value', name: 'Z', check: null },
    { type: 'input_value', name: 'RADIUS', check: null },
  ], 'Create an explosion. NOT a confirmed API — generates a stub + warning.', 'unsupported', { keywords: ['explosion', 'boom', 'tnt'] }),
  st('bloxd_spawn_entity', 'spawn entity %2 at x:%1 y:%2 z:%3', [
    { type: 'input_value', name: 'X', check: null }, { type: 'input_value', name: 'Y', check: null }, { type: 'input_value', name: 'Z', check: null },
    { type: 'input_value', name: 'ENTITY', check: null },
  ], 'Spawn an entity. NOT a confirmed API — generates a stub + warning.', 'unsupported', { keywords: ['spawn', 'entity', 'mob'] }),
  rep('bloxd_get_nearby_players', 'world', CATEGORY_COLOR.world, 'player ids in world', [], 'All player ids (api.getPlayerIds). Filter by distance yourself.', 'confirmed', { keywords: ['players', 'nearby', 'ids', 'list'] }),
  rep('bloxd_check_block_coords', 'world', CATEGORY_COLOR.world, 'block at x:%1 y:%2 z:%3 is %4 ?', [
    { type: 'input_value', name: 'X', check: null }, { type: 'input_value', name: 'Y', check: null }, { type: 'input_value', name: 'Z', check: null },
    { type: 'field_dropdown', name: 'BLOCK', options: BLOCK_NAMES },
  ], 'True if the block at the coordinates equals the chosen block.', 'confirmed', { keywords: ['check', 'block', 'equals'] }),

  // ===================== LOGIC =====================
  st('bloxd_if', 'if %1 then %2', [
    { type: 'input_value', name: 'COND', check: null }, { type: 'input_statement', name: 'DO' },
  ], 'Run the inner blocks if the condition is true.', 'confirmed', { keywords: ['if', 'condition'] }),
  st('bloxd_ifelse', 'if %1 then %2 else %3', [
    { type: 'input_value', name: 'COND', check: null }, { type: 'input_statement', name: 'DO' }, { type: 'input_statement', name: 'ELSE' },
  ], 'Run the first branch if true, otherwise the second.', 'confirmed', { keywords: ['if', 'else'] }),
  rep('bloxd_equals', 'logic', CATEGORY_COLOR.logic, '%1 = %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'True if A equals B.', 'confirmed', { keywords: ['equals', '='] }),
  rep('bloxd_notequals', 'logic', CATEGORY_COLOR.logic, '%1 ≠ %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'True if A does not equal B.', 'confirmed', { keywords: ['not equals', '!='] }),
  rep('bloxd_greater', 'logic', CATEGORY_COLOR.logic, '%1 > %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'True if A is greater than B.', 'confirmed', { keywords: ['greater', '>'] }),
  rep('bloxd_less', 'logic', CATEGORY_COLOR.logic, '%1 < %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'True if A is less than B.', 'confirmed', { keywords: ['less', '<'] }),
  rep('bloxd_and', 'logic', CATEGORY_COLOR.logic, '%1 and %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'True if both are true.', 'confirmed', { keywords: ['and', '&&'] }),
  rep('bloxd_or', 'logic', CATEGORY_COLOR.logic, '%1 or %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'True if either is true.', 'confirmed', { keywords: ['or', '||'] }),
  rep('bloxd_not', 'logic', CATEGORY_COLOR.logic, 'not %1', [{ type: 'input_value', name: 'A', check: null }], 'Inverts a boolean.', 'confirmed', { keywords: ['not', '!'] }),
  rep('bloxd_boolean', 'logic', CATEGORY_COLOR.logic, '%1', [{ type: 'field_dropdown', name: 'VAL', options: [['true', 'true'], ['false', 'false']] }], 'The boolean true or false.', 'confirmed', { keywords: ['true', 'false', 'boolean'] }),
  rep('bloxd_is_alive', 'logic', CATEGORY_COLOR.logic, 'player %1 is alive', [{ type: 'input_value', name: 'PLAYER', check: null }], 'True if the player/lifeform is alive (api.isAlive).', 'confirmed', { keywords: ['alive', 'dead'] }),

  // ===================== LOOPS =====================
  st('bloxd_repeat', 'repeat %1 times %2', [
    { type: 'input_value', name: 'TIMES', check: null }, { type: 'input_statement', name: 'DO' },
  ], 'Repeat the inner blocks a fixed number of times.', 'confirmed', { keywords: ['repeat', 'loop', 'for'] }),
  st('bloxd_repeat_forever', 'repeat forever %1', [{ type: 'input_statement', name: 'DO' }], 'Loop the inner blocks forever (while true).', 'confirmed', { keywords: ['forever', 'loop', 'while'] }),
  st('bloxd_repeat_until', 'repeat until %1 %2', [
    { type: 'input_value', name: 'COND', check: null }, { type: 'input_statement', name: 'DO' },
  ], 'Repeat until the condition becomes true.', 'confirmed', { keywords: ['until', 'loop', 'while'] }),
  st('bloxd_for_each_player', 'for each player %1 do %2', [
    { type: 'field_input', name: 'PVAR', text: 'pid' }, { type: 'input_statement', name: 'DO' },
  ], 'Loop over every player id in the world.', 'confirmed', { keywords: ['for', 'each', 'player', 'loop'] }),
  st('bloxd_for_each_item', 'for each %1 in list %2 do %3', [
    { type: 'field_input', name: 'IVAR', text: 'item' }, { type: 'input_value', name: 'LIST', check: null }, { type: 'input_statement', name: 'DO' },
  ], 'Loop over each element of an array.', 'confirmed', { keywords: ['for', 'each', 'item', 'array', 'list'] }),
  st('bloxd_loop_break', 'stop this loop', [], 'Stop the enclosing loop (break).', 'confirmed', { keywords: ['break', 'stop', 'exit'] }),
  st('bloxd_loop_continue', 'skip to next loop', [], 'Skip to the next loop iteration (continue).', 'confirmed', { keywords: ['continue', 'skip'] }),

  // ===================== VARIABLES =====================
  st('bloxd_var_set', 'set %1 to %2', [
    { type: 'field_dropdown', name: 'VAR', options: varOptions }, { type: 'input_value', name: 'VALUE', check: null },
  ], 'Set a variable. Global variables use globalThis; locals are function-scoped.', 'custom', { keywords: ['set', 'variable', 'assign'] }),
  st('bloxd_var_change', 'change %1 by %2', [
    { type: 'field_dropdown', name: 'VAR', options: varOptions }, { type: 'input_value', name: 'VALUE', check: null },
  ], 'Add a value to a variable (change by).', 'custom', { keywords: ['change', 'variable', 'increment'] }),
  rep('bloxd_var_get', 'vars', CATEGORY_COLOR.vars, '%1', [{ type: 'field_dropdown', name: 'VAR', options: varOptions }], 'Read a variable value.', 'custom', { keywords: ['get', 'variable', 'read'] }),
  st('bloxd_pvar_set', 'set player variable %1 for %2 to %3', [
    { type: 'field_input', name: 'NAME', text: 'score' }, { type: 'input_value', name: 'PLAYER', check: null }, { type: 'input_value', name: 'VALUE', check: null },
  ], 'Store a per-player value (BloxdScratch convention using globalThis.__pvars).', 'custom', { keywords: ['player', 'variable', 'per-player'] }),
  rep('bloxd_pvar_get', 'vars', CATEGORY_COLOR.vars, 'player variable %1 for %2', [
    { type: 'field_input', name: 'NAME', text: 'score' }, { type: 'input_value', name: 'PLAYER', check: null },
  ], 'Read a per-player value (BloxdScratch convention).', 'custom', { keywords: ['player', 'variable', 'get'] }),

  // ===================== MATH =====================
  rep('bloxd_math_add', 'math', CATEGORY_COLOR.math, '%1 + %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'Add two numbers.', 'confirmed', { keywords: ['add', '+', 'plus'] }),
  rep('bloxd_math_sub', 'math', CATEGORY_COLOR.math, '%1 − %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'Subtract B from A.', 'confirmed', { keywords: ['subtract', '-', 'minus'] }),
  rep('bloxd_math_mul', 'math', CATEGORY_COLOR.math, '%1 × %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'Multiply two numbers.', 'confirmed', { keywords: ['multiply', '*', 'times'] }),
  rep('bloxd_math_div', 'math', CATEGORY_COLOR.math, '%1 ÷ %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'Divide A by B.', 'confirmed', { keywords: ['divide', '/'] }),
  rep('bloxd_math_random', 'math', CATEGORY_COLOR.math, 'random %1 to %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'Random integer between A and B (inclusive).', 'confirmed', { keywords: ['random', 'rand'] }),
  rep('bloxd_math_round', 'math', CATEGORY_COLOR.math, 'round %1', [{ type: 'input_value', name: 'A', check: null }], 'Round to nearest integer.', 'confirmed', { keywords: ['round'] }),
  rep('bloxd_math_abs', 'math', CATEGORY_COLOR.math, 'absolute %1', [{ type: 'input_value', name: 'A', check: null }], 'Absolute value.', 'confirmed', { keywords: ['abs', 'absolute'] }),
  rep('bloxd_math_clamp', 'math', CATEGORY_COLOR.math, 'clamp %1 between %2 and %3', [
    { type: 'input_value', name: 'V', check: null }, { type: 'input_value', name: 'MIN', check: null }, { type: 'input_value', name: 'MAX', check: null },
  ], 'Clamp a value between min and max.', 'confirmed', { keywords: ['clamp', 'limit'] }),
  rep('bloxd_math_min', 'math', CATEGORY_COLOR.math, 'min of %1 %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'Smaller of two values.', 'confirmed', { keywords: ['min', 'minimum'] }),
  rep('bloxd_math_max', 'math', CATEGORY_COLOR.math, 'max of %1 %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'Larger of two values.', 'confirmed', { keywords: ['max', 'maximum'] }),
  rep('bloxd_math_number', 'math', CATEGORY_COLOR.math, '%1', [{ type: 'field_number', name: 'NUM', value: 0, precision: 1 }], 'A number literal.', 'confirmed', { keywords: ['number', 'value'] }),

  // ===================== TEXT =====================
  rep('bloxd_text_join', 'text', CATEGORY_COLOR.text, 'join %1 %2', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null },
  ], 'Concatenate two values into text.', 'confirmed', { keywords: ['join', 'concat', 'text'] }),
  rep('bloxd_text_length', 'text', CATEGORY_COLOR.text, 'length of %1', [{ type: 'input_value', name: 'A', check: null }], 'Number of characters in the text.', 'confirmed', { keywords: ['length', 'size'] }),
  rep('bloxd_text_to_number', 'text', CATEGORY_COLOR.text, 'to number %1', [{ type: 'input_value', name: 'A', check: null }], 'Convert text to a number (Number).', 'confirmed', { keywords: ['number', 'convert', 'parse'] }),
  rep('bloxd_text_to_string', 'text', CATEGORY_COLOR.text, 'to text %1', [{ type: 'input_value', name: 'A', check: null }], 'Convert a value to text (String).', 'confirmed', { keywords: ['string', 'convert'] }),
  rep('bloxd_text_format', 'text', CATEGORY_COLOR.text, 'format %1 %2 %3', [
    { type: 'input_value', name: 'A', check: null }, { type: 'input_value', name: 'B', check: null }, { type: 'input_value', name: 'C', check: null },
  ], 'Build a message from up to three parts.', 'confirmed', { keywords: ['format', 'template', 'message'] }),
  rep('bloxd_text_literal', 'text', CATEGORY_COLOR.text, '%1', [{ type: 'field_input', name: 'TEXT', text: 'hello' }], 'A text literal.', 'confirmed', { keywords: ['text', 'string', 'literal'] }),

  // ===================== FUNCTIONS =====================
  {
    type: 'bloxd_func_def', category: 'functions', desc: 'Define a custom function. Use "function argument" blocks inside for its inputs. Stack the function body below this block.',
    keywords: ['function', 'define', 'procedure'], apiStatus: 'custom', helpUrl: 'https://bloxd.io/docs/',
    def: {
      type: 'bloxd_func_def', message0: 'to function %1 with %2 input(s)',
      args0: [
        { type: 'field_input', name: 'NAME', text: 'myFunction' },
        { type: 'field_number', name: 'PARAMS', value: 0, min: 0, max: 3, precision: 1 },
      ],
      nextStatement: null, colour: CATEGORY_COLOR.functions, tooltip: 'Define a custom function.',
    },
  },
  st('bloxd_func_call', 'call function %1  %2  %3  %4', [
    { type: 'field_dropdown', name: 'FUNC', options: funcOptions },
    { type: 'input_value', name: 'A0', check: null }, { type: 'input_value', name: 'A1', check: null }, { type: 'input_value', name: 'A2', check: null },
  ], 'Call a custom function.', 'custom', { keywords: ['call', 'function', 'run'] }),
  rep('bloxd_arg', 'functions', CATEGORY_COLOR.functions, 'argument %1', [{ type: 'field_dropdown', name: 'ARG', options: [['p0', 'p0'], ['p1', 'p1'], ['p2', 'p2']] }], 'An input of the current function.', 'custom', { keywords: ['argument', 'param', 'input'] }),
  st('bloxd_func_return', 'return %1', [{ type: 'input_value', name: 'VALUE', check: null }], 'Return a value from a function.', 'custom', { keywords: ['return', 'result'] }),

  // ===================== TIMERS (custom / unsupported) =====================
  st('bloxd_timer_start', 'start timer %1 every %2 ms', [
    { type: 'field_input', name: 'NAME', text: 'myTimer' }, { type: 'field_number', name: 'MS', value: 1000, precision: 1 },
  ], 'Start a repeating timer. Bloxd has no timers — generates a stub + warning.', 'unsupported', { keywords: ['timer', 'interval', 'start'] }),
  st('bloxd_timer_stop', 'stop timer %1', [{ type: 'field_input', name: 'NAME', text: 'myTimer' }], 'Stop a timer. Bloxd has no timers — generates a stub + warning.', 'unsupported', { keywords: ['timer', 'stop'] }),
  st('bloxd_delay', 'wait %1 ms', [{ type: 'field_number', name: 'MS', value: 1000, precision: 1 }], 'Pause execution. Bloxd is synchronous — generates a stub + warning.', 'unsupported', { keywords: ['wait', 'delay', 'sleep'] }),
  st('bloxd_repeat_interval', 'every %1 ms do %2', [
    { type: 'field_number', name: 'MS', value: 1000, precision: 1 }, { type: 'input_statement', name: 'DO' },
  ], 'Run code on an interval. Bloxd has no timers — generates a stub + warning.', 'unsupported', { keywords: ['interval', 'every', 'timer'] }),
  st('bloxd_countdown', 'countdown from %1 every %2 ms', [
    { type: 'field_number', name: 'FROM', value: 10, precision: 1 }, { type: 'field_number', name: 'MS', value: 1000, precision: 1 },
  ], 'Count down from a number. Bloxd has no timers — generates a stub + warning.', 'unsupported', { keywords: ['countdown', 'timer'] }),

  // ===================== UI =====================
  st('bloxd_ui_message', 'send message %1 to everyone (%2)', [
    { type: 'input_value', name: 'TEXT', check: null }, { type: 'field_dropdown', name: 'COLOR', options: COLORS.map(c => [c, c]) },
  ], 'Broadcast a message to all players (api.broadcastMessage).', 'confirmed', { keywords: ['broadcast', 'message', 'announce'] }),
  st('bloxd_ui_actionbar', 'show action bar %1 to player %2', [
    { type: 'input_value', name: 'TEXT', check: null }, { type: 'input_value', name: 'PLAYER', check: null },
  ], 'Show a flying middle message (api.sendFlyingMiddleMessage).', 'confirmed', { keywords: ['actionbar', 'fly', 'message'] }),
  st('bloxd_ui_notification', 'show notification %1 to player %2', [
    { type: 'input_value', name: 'TEXT', check: null }, { type: 'input_value', name: 'PLAYER', check: null },
  ], 'Show a notification (api.sendFlyingMiddleMessage).', 'confirmed', { keywords: ['notification', 'alert'] }),
  st('bloxd_ui_element', 'set UI option %1 to %2 for player %3', [
    { type: 'field_dropdown', name: 'OPTION', options: CLIENT_OPTS.map(o => [o, o]) },
    { type: 'input_value', name: 'VALUE', check: null }, { type: 'input_value', name: 'PLAYER', check: null },
  ], 'Change a client option for one player (api.setClientOption).', 'confirmed', { keywords: ['ui', 'client', 'option', 'set'] }),
  st('bloxd_ui_dialogue', 'show dialogue %1 by %2 to player %3', [
    { type: 'input_value', name: 'LINE', check: null }, { type: 'input_value', name: 'SPEAKER', check: null }, { type: 'input_value', name: 'PLAYER', check: null },
  ], 'Show a dialogue box (api.setClientOption dialogue).', 'confirmed', { keywords: ['dialogue', 'speech', 'npc'] }),
  st('bloxd_ui_scoreboard', 'set scoreboard %1 to %2 for player %3', [
    { type: 'input_value', name: 'LINE', check: null }, { type: 'input_value', name: 'VALUE', check: null }, { type: 'input_value', name: 'PLAYER', check: null },
  ], 'Update a scoreboard line. NOT a confirmed API — generates a stub + warning.', 'unsupported', { keywords: ['scoreboard', 'score'] }),

  // ===================== CONTEXT REPORTERS =====================
  rep('bloxd_ctx_player', 'events', CATEGORY_COLOR.events, 'the player (playerId)', [], 'The player the current callback is about.', 'confirmed', { keywords: ['player', 'playerId', 'id'] }),
  rep('bloxd_ctx_message', 'events', CATEGORY_COLOR.events, 'the chat message', [], 'The chat message (only inside "when player chats").', 'confirmed', { keywords: ['message', 'chat'] }),
  rep('bloxd_ctx_thispos', 'events', CATEGORY_COLOR.events, 'this block position', [], 'The [x,y,z] position of the running code block/board.', 'confirmed', { keywords: ['thispos', 'position'] }),
  rep('bloxd_ctx_myid', 'events', CATEGORY_COLOR.events, 'my id (myId)', [], 'The id of the player who ran the code.', 'confirmed', { keywords: ['myid', 'id'] }),
  rep('bloxd_ctx_ms', 'events', CATEGORY_COLOR.events, 'milliseconds (ms)', [], 'Milliseconds since the previous tick (only inside "every tick").', 'confirmed', { keywords: ['ms', 'time', 'tick'] }),
  rep('bloxd_ctx_api', 'events', CATEGORY_COLOR.events, 'api', [], 'The global Bloxd api object.', 'confirmed', { keywords: ['api'] }),
  rep('bloxd_ctx_players', 'events', CATEGORY_COLOR.events, 'all player ids', [], 'Array of all player ids (api.getPlayerIds()).', 'confirmed', { keywords: ['players', 'ids'] }),

  // ===================== CUSTOM JAVASCRIPT =====================
  {
    type: 'bloxd_custom_js', category: 'custom', desc: 'Run raw JavaScript. Select the block and edit the code in the Inspector (right panel).',
    keywords: ['custom', 'javascript', 'raw', 'code'], apiStatus: 'custom', helpUrl: 'https://bloxd.io/docs/',
    def: {
      type: 'bloxd_custom_js', message0: 'run custom JavaScript: %1', colour: '#cfcfcf',
      args0: [{ type: 'field_input', name: 'CODE', text: 'api.log("hello from BloxdScratch");' }],
      previousStatement: null, nextStatement: null, tooltip: 'Run raw JavaScript.',
    },
  },
];

// Flat lookup tables used by the generator, search and inspector.
export const BLOCK_META = Object.fromEntries(BLOCKS.map(b => [b.type, b]));
export const BLOCK_API_STATUS = Object.fromEntries(BLOCKS.map(b => [b.type, b.apiStatus || 'confirmed']));

let registered = false;
export function registerBlocks() {
  if (registered) return;
  const defs = BLOCKS.map(b => {
    const d = { ...b.def };
    d.colour = d.colour || CATEGORY_COLOR[b.category] || '#888';
    return d;
  });
  window.Blockly.common.defineBlocksWithJsonArray(defs);
  registered = true;
}
