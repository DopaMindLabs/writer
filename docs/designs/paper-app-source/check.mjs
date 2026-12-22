// Checks every built board: links, unfilled picture slots, template values and the drawing script.
// Usage: node check.mjs <folder with the built boards>
import console from 'node:console';
import fs from 'node:fs';
import process from 'node:process';

const dir = `${process.argv[2]}/`;
let problems = 0;
const report = (...parts) => {
  console.log(...parts);
  problems += 1;
};

globalThis.DCLogic = class {
  constructor() {
    this.props = {};
    this.state = {};
  }
  setState(patch) {
    Object.assign(this.state, patch);
  }
  forceUpdate() {
    return undefined;
  }
};

const point = (x, y) => ({ clientX: x, clientY: y, pointerId: 1, preventDefault: () => undefined });

const checkDrawing = (file, board) => {
  const calls = [];
  const context = new Proxy(
    {},
    {
      get: (target, key) => (key in target ? target[key] : () => calls.push(key)),
      set: (target, key, value) => {
        target[key] = value;
        return true;
      },
    },
  );
  board.setCv({
    getContext: () => context,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: board.W / 2, height: board.H / 2 }),
    setPointerCapture: () => undefined,
  });
  const values = board.renderVals();
  values.down(point(10, 10));
  values.move(point(30, 40));
  values.move(point(60, 42));
  values.up();
  if (board.strokes.length !== 1 || !calls.includes('lineTo')) report('drawing fails', file);
  values.undo();
  if (board.strokes.length !== 0) report('undo fails', file);
};

const files = fs.readdirSync(dir).filter((name) => name.endsWith('.dc.html'));
const known = new Set(files);
for (const file of files) {
  const source = fs.readFileSync(dir + file, 'utf8');
  for (const [, target] of source.matchAll(/href="([\w-]+\.dc\.html)"/g)) {
    if (!known.has(target)) report('dead link', file, target);
  }
  if (source.includes('@@')) report('unfilled', file);
  const script = /data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(source)[1];
  const Board = (0, eval)(`(${script.replace('class Component', 'class')})`);
  const board = new Board();
  const values = board.renderVals();
  for (const [, name] of source.split('data-dc-script')[0].matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)) {
    if (!(name in values)) report('hole without value', file, name);
  }
  if (board.setCv) checkDrawing(file, board);
}
console.log(files.length, 'boards, problems:', problems);
