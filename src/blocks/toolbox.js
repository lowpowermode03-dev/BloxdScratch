// Builds the Blockly toolbox configuration from the category + block metadata.
import { CATEGORIES, CATEGORY_COLOR } from './categories.js';
import { BLOCKS } from './definitions.js';

export function buildToolbox() {
  const byCat = {};
  for (const b of BLOCKS) {
    (byCat[b.category] ||= []).push(b);
  }
  const contents = CATEGORIES
    .filter(cat => byCat[cat.id] && byCat[cat.id].length)
    .map(cat => ({
      kind: 'category',
      name: cat.name,
      colour: cat.color,
      contents: byCat[cat.id].map(b => ({ kind: 'block', type: b.type })),
    }));
  return { kind: 'categoryToolbox', contents };
}
