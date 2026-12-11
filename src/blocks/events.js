// Event (hat) block metadata + context reporters + API status legend.
//
// IMPORTANT: Bloxd.io only supports callbacks registered in World Code.
// "confirmed"  = documented Bloxd callback / api method.
// "uncertain"  = appears in community docs but not the official reference; use with care.
// "unsupported"= no documented API exists; generates a best-effort stub + a compatibility warning.
// "custom"     = BloxdScratch convention (works on top of verified APIs, not official).

export const EVENTS = {
  bloxd_event_join:        { name: 'onPlayerJoin',        params: ['playerId', 'fromGameReset'],           status: 'confirmed' },
  bloxd_event_leave:       { name: 'onPlayerLeave',       params: ['playerId', 'serverIsShuttingDown'],    status: 'confirmed' },
  bloxd_event_chat:        { name: 'onPlayerChat',        params: ['playerId', 'message'],                 status: 'confirmed' },
  bloxd_event_click:       { name: 'onPlayerClick',       params: ['playerId'],                             status: 'confirmed' },
  bloxd_event_jump:        { name: 'onPlayerJump',        params: ['playerId'],                             status: 'confirmed' },
  bloxd_event_respawn:     { name: 'onRespawnRequest',    params: ['playerId'],                             status: 'confirmed' },
  bloxd_event_changeblock: { name: 'onPlayerChangeBlock', params: ['playerId', 'x', 'y', 'z', 'fromBlock', 'toBlock'], status: 'confirmed' },
  bloxd_event_close:       { name: 'onClose',             params: ['serverIsShuttingDown'],                 status: 'confirmed' },
  bloxd_event_tick:        { name: 'tick',                params: ['ms'],                                   status: 'confirmed' },
  bloxd_event_damaged:     { name: 'onPlayerDamaged',     params: ['playerId', 'damage', 'attackerId'],     status: 'uncertain' },
  bloxd_event_dies:        { name: 'onPlayerDeath',       params: ['playerId'],                             status: 'unsupported' },
  bloxd_event_moves:       { name: 'onPlayerMove',        params: ['playerId'],                             status: 'unsupported' },
  bloxd_event_interact:    { name: 'onPlayerInteract',    params: ['playerId'],                             status: 'unsupported' },
  bloxd_event_key:         { name: 'onPlayerKey',         params: ['playerId', 'key'],                     status: 'unsupported' },
  bloxd_event_start:       { name: null,                  params: [],                                       status: 'confirmed', topLevel: true },
};

// Context reporters resolve to an identifier valid inside certain callbacks.
export const CONTEXT_REPORTERS = {
  bloxd_ctx_player:  { id: 'playerId',  needs: ['playerId'],                              help: 'The player the callback is about (playerId).' },
  bloxd_ctx_message: { id: 'message',   needs: ['message'],                               help: 'The chat message (only inside "when player chats").' },
  bloxd_ctx_thispos: { id: 'thisPos',  needs: [],                                        help: 'Position [x,y,z] of the running code block/board. Always available.' },
  bloxd_ctx_myid:    { id: 'myId',     needs: [],                                        help: 'The id of the player who ran the code. Always available.' },
  bloxd_ctx_ms:      { id: 'ms',       needs: ['ms'],                                    help: 'Milliseconds since the previous tick (only inside "every tick").' },
  bloxd_ctx_api:     { id: 'api',      needs: [],                                        help: 'The global Bloxd api object.' },
  bloxd_ctx_players: { id: 'api.getPlayerIds()', needs: [],                              help: 'Array of all player ids currently in the world.' },
};

// Always-available identifiers (no callback scope needed).
export const GLOBAL_IDENTIFIERS = new Set(['thisPos', 'myId', 'api', 'globalThis', 'ownerDbId']);

export const API_STATUS_LEGEND = {
  confirmed:   { label: 'Confirmed API', cls: 'ok',    note: 'Documented Bloxd.io API method/callback.' },
  uncertain:   { label: 'Unverified',   cls: 'warn',  note: 'Appears in community docs but not the official reference. Test before shipping.' },
  unsupported: { label: 'Unsupported',  cls: 'err',   note: 'No documented API. Generates a stub + warning; replace with your own code.' },
  custom:      { label: 'Custom',       cls: 'ok',    note: 'BloxdScratch convention built on verified APIs.' },
};
