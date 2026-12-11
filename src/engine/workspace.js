// ============================================================
// Blockly workspace engine: inject, configure, and provide helpers.
// Blockly supplies the mature block engine (drag/drop, snapping,
// zoom/pan, serialization) so we focus on Bloxd-specific logic.
// We use the vendored UMD global (window.Blockly) — no bundler required.
// ============================================================
import { buildToolbox } from '../blocks/toolbox.js';
import { registerBlocks } from '../blocks/definitions.js';

const B = window.Blockly;

function makeDarkTheme() {
  try {
    if (B.Themes && B.Themes.Classic) {
      return B.Theme.defineTheme('bloxdDark', {
        name: 'bloxdDark',
        base: B.Themes.Classic,
        componentStyles: {
          flyoutBackgroundColour: '#1c1c22',
          flyoutOpacity: 1,
          scrollbarColour: '#4a4a57',
          insertionMarkerColour: '#29d3c2',
          cursorColour: '#29d3c2',
          toolboxBackgroundColour: '#202028',
        },
        fontStyle: { family: 'system-ui, sans-serif', size: 12 },
        startHats: true,
      });
    }
  } catch (e) { /* fall through */ }
  return undefined;
}

export function createWorkspace(div) {
  registerBlocks();
  const theme = makeDarkTheme();

  const ws = B.inject(div, {
    toolbox: buildToolbox(),
    theme,
    renderer: 'geras',
    grid: { spacing: 24, length: 3, colour: '#2c2c36', snap: true, backgroundColor: '#16161a' },
    zoom: {
      controls: true, wheel: true, startScale: 0.9, maxScale: 2, minScale: 0.3, scaleSpeed: 1.1,
    },
    trashcan: true,
    sounds: false,
    renderer: 'geras',
  });
  ws.bloxdDark = true;
  return ws;
}

// Create a block of `type` and drop it near the centre of the current view.
export function spawnBlock(workspace, type) {
  const block = workspace.newBlock(type);
  block.initSvg();
  const metrics = workspace.getMetrics();
  const tp = workspace.getViewport();
  const x = tp.left + Math.max(40, metrics.viewWidth ? metrics.viewWidth / 2 : 200) - tp.scale * 120;
  const y = tp.top + 80;
  block.moveBy(x, y);
  return block;
}

export { B as Blockly };
