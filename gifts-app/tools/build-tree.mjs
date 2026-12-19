// DOES: bundles the small tone-tree/*.json branch files into tone-tree.js (window.BOMH_TONE_TREE) for the page.
// IN: gifts-app/tone-tree/**.json. OUT: gifts-app/tone-tree.js. Run: node tools/build-tree.mjs (deploy runs it too).
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'tone-tree');
const tree = {index: JSON.parse(readFileSync(join(root, 'index.json'), 'utf8'))};
for (const part of ['element', 'center', 'moment', 'leaf']) {
  tree[part] = {};
  for (const f of readdirSync(join(root, part)).filter(f => f.endsWith('.json')).sort()) {
    const n = JSON.parse(readFileSync(join(root, part, f), 'utf8')); tree[part][n.id] = n;
  }
}
writeFileSync(join(root, '..', 'tone-tree.js'), '/* built by tools/build-tree.mjs from tone-tree/ — edit the branch files, not this */\nwindow.BOMH_TONE_TREE=' + JSON.stringify(tree) + ';\n');
console.log('tone tree', tree.index.version, Object.fromEntries(Object.entries(tree).map(([k, v]) => [k, Object.keys(v).length])));
