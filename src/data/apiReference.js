// Documented Bloxd.io API surface used by the Inspector "API" tab and help.
// Sources: bloxd.io/docs, Bloxd.io Wiki (Code Block), community code-api docs.
// Only include methods we are confident are real; others are flagged at block level.
import { API_STATUS_LEGEND } from '../blocks/events.js';

export const CONFIRMED_API = [
  { group: 'Player', items: [
    'api.getPosition(entityId)', 'api.setPosition(entityId, x, y, z)',
    'api.getEntityName(entityId)', 'api.getHealth(entityId)', 'api.setHealth(entityId, value)',
    'api.applyHealthChange(entityId, value)', 'api.killLifeform(entityId)', 'api.isAlive(lifeformId)',
    'api.setVelocity(entityId, x, y, z)', 'api.applyImpulse(entityId, x, y, z)',
    'api.setPlayerPose(playerId, pose)', 'api.giveItem(playerId, item, count)',
    'api.sendMessage(playerId, text, { color })', 'api.broadcastMessage(text, { color })',
    'api.sendFlyingMiddleMessage(playerId, [text], distance)', 'api.kickPlayer(playerId, reason)',
    'api.applyEffect(playerId, effect, ms, opts)', 'api.playSound(playerId, sound, vol, pitch)',
    'api.setClientOption(playerId, option, value)', 'api.changePlayerIntoSkin(playerId, slot, skin)',
  ] },
  { group: 'World', items: [
    'api.getBlock(x, y, z)', 'api.setBlock(x, y, z, "Block")', 'api.setBlockRect(pos1, pos2, "Block")',
    'api.getBlockId(x, y, z)', 'api.getBlockData(x, y, z)', 'api.setBlockData(x, y, z, data)',
    'api.getChunk(pos)', 'api.isBlockInLoadedChunk(x, y, z)',
    'api.getBlockCoordinatesPlayerStandingOn(playerId)', 'api.getBlockTypesPlayerStandingOn(playerId)',
  ] },
  { group: 'Players & Lobby', items: [
    'api.getPlayerIds()', 'api.getPlayerId(playerName)', 'api.getNumPlayers()',
    'api.playerIsInGame(playerId)', 'api.getLobbyName()', 'api.getLobbyType()',
    'api.now()', 'api.log(...args)',
  ] },
  { group: 'Globals (always available)', items: [
    'myId / playerId', 'thisPos ([x,y,z])', 'api', 'globalThis', 'api.ownerDbId',
  ] },
  { group: 'World Code callbacks', items: [
    'tick(ms)', 'onPlayerJoin(playerId, fromGameReset)', 'onPlayerLeave(playerId, serverIsShuttingDown)',
    'onPlayerChat(playerId, message)', 'onPlayerClick(playerId)', 'onPlayerJump(playerId)',
    'onRespawnRequest(playerId)', 'onPlayerChangeBlock(playerId, x, y, z, fromBlock, toBlock)', 'onClose(serverIsShuttingDown)',
  ] },
];

export const API_NOTES = [
  'Code runs in a QuickJS sandbox: no window, no setTimeout/setInterval, no async. Write synchronous code.',
  'World Code (F8) registers callbacks; Code Blocks run on click and cannot register callbacks.',
  'Share state between contexts with globalThis (let/const inside a callback do not persist).',
  'Callbacks run once per event; tick runs ~20 times per second.',
  'Block names must be valid Bloxd block names (e.g. "Stone", "Air", "Block of Gold").',
  'World Code is limited to ~16,000 characters.',
];

export { API_STATUS_LEGEND };
