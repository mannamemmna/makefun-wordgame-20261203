/* Word Loom — one small word game: no library, no network, no build step.
 *
 * The cloth is a 6x6 warp of letters. A word is traced along tiles that touch (sideways, up,
 * down or diagonally), each tile at most once. A word the loom knows becomes a glowing thread
 * and pays tension back; a word it does not know snaps its thread back and costs a little.
 * Ten woven threads finish the cloth; tension at zero jams the loom.
 */

/* ---------- the loom's vocabulary ---------- */

// WORDS comes from words.js, which index.html loads just before this file.
const DICT = new Set(WORDS);
const PREFIX = new Set();
for (const w of WORDS) for (let i = 1; i <= w.length; i++) PREFIX.add(w.slice(0, i));

/* ---------- the cloth ---------- */

const N = 6;
const GOAL = 10;
const MAX_LEN = 6;
const FILL = 'eeeeeeaaaaaaiiiiiioooooouuuuunnnnrrrrttttllllssssddddgggbbbccmmpphhhyyffwwkkvvbxzjq';
const STEPS = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

/** A small xorshift generator, so a seed always gives the same cloth. */
function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

function shuffleInto(list, rand) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = (rand() * (i + 1)) | 0;
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Lays one word straight along a random direction, if every letter it crosses agrees. */
function placeWord(cells, word, rand) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const step = STEPS[(rand() * STEPS.length) | 0];
    const r0 = (rand() * N) | 0;
    const c0 = (rand() * N) | 0;
    const r1 = r0 + step[0] * (word.length - 1);
    const c1 = c0 + step[1] * (word.length - 1);
    if (r1 < 0 || r1 >= N || c1 < 0 || c1 >= N) continue;
    let fits = true;
    for (let i = 0; i < word.length && fits; i++) {
      const at = (r0 + step[0] * i) * N + c0 + step[1] * i;
      if (cells[at] && cells[at] !== word[i]) fits = false;
    }
    if (!fits) continue;
    for (let i = 0; i < word.length; i++) {
      cells[(r0 + step[0] * i) * N + c0 + step[1] * i] = word[i];
    }
    return true;
  }
  return false;
}

/** Nine dictionary words are laid into the grid first, then the gaps are filled with warm letters. */
function buildCloth(seed) {
  const rand = makeRng(seed);
  const cells = new Array(N * N).fill('');
  const pool = shuffleInto(WORDS.filter((w) => w.length >= 3 && w.length <= 5), rand);
  let planted = 0;
  for (const word of pool) {
    if (planted >= 9) break;
    if (placeWord(cells, word, rand)) planted++;
  }
  for (let i = 0; i < cells.length; i++) if (!cells[i]) cells[i] = FILL[(rand() * FILL.length) | 0];
  return cells;
}

const NEIGHBORS = Array.from({ length: N * N }, (_, i) => {
  const r = (i / N) | 0;
  const c = i % N;
  const near = [];
  for (const [dr, dc] of STEPS) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < N && nc >= 0 && nc < N) near.push(nr * N + nc);
  }
  return near;
});

/** Every dictionary word traceable on a cloth — a thin cloth is thrown back. */
function countTraceable(cells) {
  const found = new Set();
  const walk = (at, text, used) => {
    for (const next of NEIGHBORS[at]) {
      if (used.indexOf(next) >= 0) continue;
      const t = text + cells[next];
      if (!PREFIX.has(t)) continue;
      if (t.length >= 3 && DICT.has(t)) found.add(t);
      if (t.length < MAX_LEN) walk(next, t, used.concat(next));
    }
  };
  for (let i = 0; i < cells.length; i++) walk(i, cells[i], [i]);
  return found;
}

/* ---------- state ---------- */

const state = {
  phase: 'title',
  seed: 0,
  seedIx: 0,
  cells: [],
  path: [],
  cursor: 0,
  dragging: false,
  woven: [],
  score: 0,
  tension: 100,
  elapsed: 0,
  snap: null,
};

const seedList = [3, 11, 27, 42, 58, 71, 86, 97, 113, 128, 141, 157];

/* ---------- page ---------- */

const cv = document.getElementById('loom');
const g = cv.getContext('2d');
const el = {
  threads: document.getElementById('tally-threads'),
  score: document.getElementById('tally-score'),
  trace: document.getElementById('trace'),
  tensionPct: document.getElementById('tension-pct'),
  tensionFill: document.getElementById('tension-fill'),
  feedback: document.getElementById('feedback'),
  woven: document.getElementById('woven'),
  titleVeil: document.getElementById('title-veil'),
  endVeil: document.getElementById('end-veil'),
  endEyebrow: document.getElementById('end-eyebrow'),
  endTitle: document.getElementById('end-title'),
  endLede: document.getElementById('end-lede'),
  endScore: document.getElementById('end-score'),
  endWords: document.getElementById('end-words'),
  endLongest: document.getElementById('end-longest'),
};

/* ---------- board geometry and drawing ---------- */

const SIDE = 1120;
const PAD = 50;
const TILE = 160;
const STEP = TILE + 12;
const THREADS = ['#f0b866', '#74dfc0', '#b9a6ff'];

function tileRect(i) {
  return { x: PAD + (i % N) * STEP, y: PAD + ((i / N) | 0) * STEP };
}

function tileCenter(i) {
  const t = tileRect(i);
  return { x: t.x + TILE / 2, y: t.y + TILE / 2 };
}

function roundRect(x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function paintWarp() {
  g.strokeStyle = 'rgba(240, 184, 102, 0.07)';
  g.lineWidth = 2;
  for (let i = 0; i <= N; i++) {
    const x = PAD + i * STEP - 6;
    g.beginPath(); g.moveTo(x, 16); g.lineTo(x, SIDE - 16); g.stroke();
    g.beginPath(); g.moveTo(16, x); g.lineTo(SIDE - 16, x); g.stroke();
  }
}

function paintTiles() {
  const active = new Set(state.path);
  const hot = state.snap && performance.now() - state.snap.at < 650 ? new Set(state.snap.path) : new Set();
  for (let i = 0; i < N * N; i++) {
    const t = tileRect(i);
    roundRect(t.x, t.y, TILE, TILE, 14);
    g.fillStyle = active.has(i) ? '#33405c' : hot.has(i) ? '#3b2b33' : '#242a3c';
    g.fill();
    g.lineWidth = active.has(i) ? 3 : 1.5;
    g.strokeStyle = active.has(i) ? 'rgba(240, 184, 102, 0.9)' : hot.has(i) ? 'rgba(232, 115, 95, 0.8)' : '#2b3145';
    g.stroke();
  }
}

/** One woven thread: a lightly bowed line through the centres of its tiles. */
function paintThread(thread, alpha) {
  const pts = thread.path.map(tileCenter);
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = thread.color;
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.shadowColor = thread.color;
  g.shadowBlur = 24;
  g.beginPath();
  g.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const nx = -(b.y - a.y);
    const ny = b.x - a.x;
    const len = Math.hypot(nx, ny) || 1;
    const bow = thread.bow * (i % 2 ? 1 : -1) * 9;
    g.quadraticCurveTo((a.x + b.x) / 2 + (nx / len) * bow, (a.y + b.y) / 2 + (ny / len) * bow, b.x, b.y);
  }
  g.stroke();
  g.shadowBlur = 0;
  g.fillStyle = thread.color;
  for (const p of [pts[0], pts[pts.length - 1]]) {
    g.beginPath(); g.arc(p.x, p.y, 5, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function paintThreads(now) {
  for (const thread of state.woven) paintThread(thread, 0.35 + 0.6 * Math.min(1, (now - thread.born) / 320));
}

function paintLetters() {
  const active = new Set(state.path);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '700 78px ui-sans-serif, system-ui, sans-serif';
  for (let i = 0; i < N * N; i++) {
    const c = tileCenter(i);
    g.fillStyle = active.has(i) ? '#ffdda6' : '#eceaf3';
    g.fillText(state.cells[i].toUpperCase(), c.x, c.y + 4);
  }
}

function paintTrace(now) {
  if (state.path.length === 0) return;
  const pts = state.path.map(tileCenter);
  g.save();
  g.strokeStyle = '#ffd79a';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.setLineDash([14, 12]);
  g.shadowColor = 'rgba(255, 215, 154, 0.9)';
  g.shadowBlur = 18;
  g.beginPath();
  g.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
  g.stroke();
  g.restore();
  const head = pts[pts.length - 1];
  g.save();
  g.strokeStyle = 'rgba(255, 215, 154, 0.85)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(head.x, head.y, 30 + Math.sin(now / 180) * 3, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

/** A rejected trace: the thread thins and fades where it was drawn. */
function paintSnap(now) {
  if (!state.snap) return;
  const age = (now - state.snap.at) / 650;
  if (age > 1) { state.snap = null; return; }
  const pts = state.snap.path.map(tileCenter);
  g.save();
  g.globalAlpha = 1 - age;
  g.strokeStyle = '#e8735f';
  g.lineWidth = 8 * (1 - age) + 1;
  g.lineCap = 'round';
  g.shadowColor = '#e8735f';
  g.shadowBlur = 16;
  g.beginPath();
  g.moveTo(pts[0].x, pts[0].y + age * 14);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y + age * 14);
  g.stroke();
  g.restore();
}

function paintCursor(now) {
  if (state.phase !== 'play') return;
  const c = tileCenter(state.cursor);
  g.save();
  g.strokeStyle = 'rgba(236, 234, 243, 0.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(c.x, c.y, 40 + Math.sin(now / 520) * 3, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

function paint(now) {
  g.clearRect(0, 0, SIDE, SIDE);
  g.fillStyle = '#171a26';
  g.fillRect(0, 0, SIDE, SIDE);
  paintWarp();
  paintTiles();
  paintThreads(now);
  paintLetters();
  paintTrace(now);
  paintSnap(now);
  paintCursor(now);
}

/* ---------- rules of play ---------- */

function touching(a, b) {
  return NEIGHBORS[a].indexOf(b) >= 0;
}

function traceWord(path) {
  return path.map((i) => state.cells[i]).join('');
}

function setNote(html, tone) {
  el.feedback.innerHTML = html;
  el.feedback.className = 'feedback ' + tone;
}

function drainRate() {
  return Math.min(6.2, 2.4 + Math.floor(state.elapsed / 20) * 0.6);
}

function weaveWord(path, word) {
  const points = word.length * 10;
  const payback = 11 + 3 * (word.length - 3);
  state.score += points;
  state.tension = Math.min(100, state.tension + payback);
  state.woven.push({
    word,
    path,
    color: THREADS[state.woven.length % THREADS.length],
    bow: 0.5 + (state.woven.length % 3) * 0.3,
    born: performance.now(),
  });
  const chip = document.createElement('li');
  chip.innerHTML = word.toUpperCase() + '<small>+' + points + '</small>';
  el.woven.prepend(chip);
  el.score.textContent = String(state.score);
  el.threads.textContent = state.woven.length + ' / ' + GOAL;
  setNote('Wove <b>' + word.toUpperCase() + '</b> &mdash; +' + points + ' points, +' + payback + ' tension.', 'good');
  if (state.woven.length >= GOAL) endGame('win');
}

function snapTrace(path, reason) {
  state.snap = { path: path.slice(), at: performance.now() };
  state.tension = Math.max(0, state.tension - 3);
  setNote(reason, 'bad');
}

function submitTrace() {
  const path = state.path.slice();
  state.path = [];
  // A tap on one tile, or a drag that never left it, is not a word and costs nothing.
  if (path.length < 2) {
    setNote('A word needs three letters or more &mdash; drag across the cloth.', 'idle');
    return;
  }
  const word = traceWord(path);
  if (word.length < 3) return snapTrace(path, 'Snapped &mdash; a word needs three letters or more.');
  if (!DICT.has(word)) return snapTrace(path, 'Snapped &mdash; <b>' + word.toUpperCase() + '</b> is not a word the loom knows.');
  if (state.woven.some((t) => t.word === word)) return snapTrace(path, 'Snapped &mdash; <b>' + word.toUpperCase() + '</b> is already woven on this cloth.');
  weaveWord(path, word);
}

/* ---------- pointer and keyboard ---------- */

function findTile(ev) {
  const rect = cv.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * SIDE;
  const y = ((ev.clientY - rect.top) / rect.height) * SIDE;
  for (let i = 0; i < N * N; i++) {
    const t = tileRect(i);
    if (x >= t.x && x <= t.x + TILE && y >= t.y && y <= t.y + TILE) return i;
  }
  return -1;
}

/** Adds a tile to the trace, or steps back when the pointer returns to the tile before it. */
function extendTo(i) {
  const last = state.path[state.path.length - 1];
  if (state.path.length >= 2 && state.path[state.path.length - 2] === i) { state.path.pop(); return; }
  if (state.path.indexOf(i) >= 0 || !touching(last, i) || state.path.length >= MAX_LEN) return;
  state.path.push(i);
  state.cursor = i;
}

cv.addEventListener('pointerdown', (ev) => {
  if (state.phase !== 'play') return;
  const i = findTile(ev);
  if (i < 0) return;
  ev.preventDefault();
  state.dragging = true;
  state.path = [i];
  state.cursor = i;
  try { cv.setPointerCapture(ev.pointerId); } catch { /* the pointer is already gone */ }
});

cv.addEventListener('pointermove', (ev) => {
  if (!state.dragging) return;
  const i = findTile(ev);
  if (i < 0 || i === state.cursor) return;
  state.cursor = i;
  if (state.path.length) extendTo(i);
});

cv.addEventListener('pointerup', () => {
  if (!state.dragging) return;
  state.dragging = false;
  submitTrace();
});

cv.addEventListener('pointercancel', () => {
  state.dragging = false;
  state.path = [];
});

const ARROWS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

window.addEventListener('keydown', (ev) => {
  if (state.phase !== 'play') {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      startCloth(state.phase === 'title' ? state.seedIx : state.seedIx + 1);
    }
    return;
  }
  if (ARROWS[ev.key]) {
    ev.preventDefault();
    const [dr, dc] = ARROWS[ev.key];
    if (state.path.length) {
      const last = state.path[state.path.length - 1];
      const r = ((last / N) | 0) + dr;
      const c = (last % N) + dc;
      if (r >= 0 && r < N && c >= 0 && c < N) extendTo(r * N + c);
    } else {
      const r = Math.min(N - 1, Math.max(0, ((state.cursor / N) | 0) + dr));
      const c = Math.min(N - 1, Math.max(0, (state.cursor % N) + dc));
      state.cursor = r * N + c;
    }
    return;
  }
  if (ev.key === ' ') {
    ev.preventDefault();
    if (state.path.length) submitTrace();
    else state.path = [state.cursor];
    return;
  }
  if (ev.key === 'Enter' && state.path.length) return submitTrace();
  if (ev.key === 'Backspace') {
    ev.preventDefault();
    state.path.pop();
    return;
  }
  if (ev.key === 'Escape') state.path = [];
});

/* ---------- a cloth, a round, its end ---------- */

/** Builds cloths from the seed list until one holds enough words to be worth weaving. */
function loadCloth(ix) {
  for (let tries = 0; tries < seedList.length; tries++) {
    const seed = seedList[(ix + tries) % seedList.length];
    const cells = buildCloth(seed);
    if (countTraceable(cells).size >= 14) return { cells, seed, ix: ix + tries };
  }
  return { cells: buildCloth(seedList[0]), seed: seedList[0], ix };
}

function startCloth(ix) {
  const cloth = loadCloth(ix);
  document.body.classList.remove('title-open');
  state.phase = 'play';
  state.seed = cloth.seed;
  state.seedIx = cloth.ix;
  state.cells = cloth.cells;
  state.path = [];
  state.cursor = 0;
  state.dragging = false;
  state.woven = [];
  state.score = 0;
  state.tension = 100;
  state.elapsed = 0;
  state.snap = null;
  el.woven.innerHTML = '';
  el.score.textContent = '0';
  el.threads.textContent = '0 / ' + GOAL;
  setNote('Drag across letters that touch, then let go to weave.', 'idle');
  el.titleVeil.classList.add('hidden');
  el.endVeil.classList.add('hidden');
}

function endGame(kind) {
  state.phase = 'over';
  const words = state.woven.length;
  const best = state.woven.reduce((a, t) => (t.word.length > a.length ? t.word : a), '');
  el.endScore.textContent = String(state.score);
  el.endWords.textContent = words + ' / ' + GOAL;
  el.endLongest.textContent = best ? best.toUpperCase() : '—';
  if (kind === 'win') {
    el.endEyebrow.textContent = 'the pattern is finished';
    el.endTitle.textContent = 'Ten threads, woven clean';
    el.endLede.textContent = 'Every thread of the cloth is lit, with ' + Math.round(state.tension) + '% tension to spare.';
  } else {
    el.endEyebrow.textContent = 'the shuttle stopped';
    el.endTitle.textContent = 'The loom jammed';
    el.endLede.textContent = 'Tension ran out with ' + words + ' of ' + GOAL + ' threads woven. The warp is still strung — try another cloth.';
  }
  el.endVeil.classList.remove('hidden');
}

/* ---------- the loop ---------- */

let last = 0;
let lastPaint = 0;

function tick(now) {
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
  last = now;
  if (state.phase === 'play') {
    state.elapsed += dt;
    state.tension -= drainRate() * dt;
    if (state.tension <= 0) {
      state.tension = 0;
      endGame('jam');
    }
  }
  if (now - lastPaint >= 33) {
    lastPaint = now;
    el.trace.textContent = state.path.length ? traceWord(state.path).toUpperCase().split('').join(' ') : '—';
    el.tensionPct.textContent = Math.round(state.tension) + '%';
    el.tensionFill.style.width = Math.max(0, state.tension) + '%';
    el.tensionFill.classList.toggle('low', state.tension < 30);
    paint(now);
  }
  requestAnimationFrame(tick);
}

document.getElementById('start').addEventListener('click', () => startCloth(0));
document.getElementById('again').addEventListener('click', () => startCloth(state.seedIx + 1));

state.cells = buildCloth(seedList[0]);
document.body.classList.add('title-open');
requestAnimationFrame(tick);
