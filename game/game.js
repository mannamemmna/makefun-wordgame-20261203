/* Word Loom — one small word game, no library, no network, no build step.
 *
 * The loom is a 6x6 warp of letters. You weave a word by tracing tiles that touch (sideways or
 * diagonally), four or five letters, each tile once in the word. A word the loom knows lights a
 * thread and cools the tension; a word it does not know snaps back and pulls it tighter.
 *
 * The twist is the spend: the letters of every woven word leave the loom for good, so the board —
 * not a clock — is what you run out of. Six threads finish the cloth; tension at 100 jams it.
 */

/* ---------- vocabulary (four and five letter words) ---------- */

const VOCAB = (
  'ABLE ACID ACRE AGED AIDE ALARM ALBUM ALERT ALIEN ALIGN ALIVE ALLEY ALONE ALPHA AMBER ANGEL ' +
  'ANGER ANGLE ANKLE APART APPLE APRON ARENA ARGUE ARISE ARMOR AROMA ARROW ASIDE ATLAS ATTIC ' +
  'AUDIO AWAKE AWARD AWARE BACON BADGE BAGEL BAKER BASIC BASIN BATCH BEACH BEARD BEAST BEGAN ' +
  'BEGIN BEING BELOW BENCH BERRY BIRCH BIRTH BLADE BLAME BLANK BLAZE BLEED BLEND BLESS BLIND ' +
  'BLINK BLOCK BLOOM BLOWN BOARD BONUS BOOST BOOTH BOUND BRAIN BRAND BRASS BRAVE BREAD BREAK ' +
  'BREED BRICK BRIDE BRIEF BRINE BRING BRISK BROAD BROOK BROOM BROWN BRUSH BUILD BUNCH CABIN ' +
  'CABLE CAMEL CANAL CANDY CANOE CARGO CARRY CARVE CATCH CAUSE CEASE CEDAR CHAIN CHAIR CHALK ' +
  'CHARM CHART CHASE CHEAP CHECK CHEER CHESS CHEST CHIEF CHILD CHIME CHINA CHORE CIDER CIVIC ' +
  'CLAIM CLASH CLASS CLEAN CLEAR CLERK CLICK CLIFF CLIMB CLOCK CLOSE CLOTH CLOUD CLOVE COACH ' +
  'COAST COCOA COLON COLOR COMET CORAL COUCH COUGH COUNT COURT COVER CRAFT CRANE CRASH CRAWL ' +
  'CRAZY CREAM CREEK CREEP CREST CRISP CROSS CROWD CROWN CRUMB CRUSH CURVE CYCLE DAILY DAIRY ' +
  'DAISY DANCE DEALT DEBUT DECAY DECOR DELAY DELTA DENSE DEPTH DERBY DIARY DIGIT DITCH DIVER ' +
  'DODGE DONOR DOUBT DOUGH DOZEN DRAFT DRAIN DRAMA DRAWN DREAM DRESS DRIFT DRILL DRINK DRIVE ' +
  'DROVE DROWN DRUNK DUSTY DWELL EAGER EAGLE EARLY EARTH EASEL EIGHT ELBOW ELDER ELECT ELITE ' +
  'EMPTY ENACT ENJOY ENTER ENTRY EQUAL ERASE ERROR ESSAY EVENT EVERY EXACT EXIST EXTRA FABLE ' +
  'FAINT FAIRY FAITH FALSE FANCY FATAL FAVOR FEAST FENCE FERRY FETCH FEVER FIBER FIELD FIERY ' +
  'FIFTH FIFTY FIGHT FILED FINAL FIRST FLAME FLASH FLASK FLEET FLESH FLINT FLOAT FLOCK FLOOD ' +
  'FLOOR FLOUR FLUID FLUSH FOCUS FORCE FORGE FORTH FORTY FORUM FOUND FRAME FRESH FRONT FROST ' +
  'FROWN FRUIT GAUGE GENRE GHOST GIANT GIVEN GLADE GLAND GLARE GLASS GLAZE GLEAM GLIDE GLOBE ' +
  'GLOOM GLORY GLOVE GOING GRACE GRADE GRAIN GRAND GRANT GRAPE GRAPH GRASP GRASS GRAVE GRAVY ' +
  'GRAZE GREAT GREEN GREET GRIEF GRILL GRIND GROAN GROOM GROSS GROUP GROVE GROWL GROWN GUARD ' +
  'GUESS GUEST GUIDE GUILD GUILT HABIT HAPPY HASTE HATCH HAUNT HAVEN HAZEL HEART HEAVY HEDGE ' +
  'HELLO HENCE HERON HINGE HITCH HOBBY HOIST HOLLY HONEY HONOR HORSE HOTEL HOUND HOUSE HOVER ' +
  'HUMAN HUMOR HURRY HUSKY IDEAL IMAGE IMPLY INDEX INNER INPUT IRONY IVORY JELLY JEWEL JOINT ' +
  'JOKER JOLLY JUDGE JUICE KARMA KAYAK KNEEL KNIFE KNOCK LABEL LABOR LANCE LARGE LASER LATCH ' +
  'LATER LAYER LEARN LEASE LEASH LEAST LEDGE LEGAL LEMON LEVEL LEVER LIGHT LILAC LIMIT LINEN ' +
  'LIVER LLAMA LOBBY LOCAL LODGE LOGIC LOOSE LORRY LOYAL LUCID LUCKY LUNAR LUNCH LYRIC MAGIC ' +
  'MAJOR MAKER MANGO MANOR MAPLE MARCH MARSH MATCH MAYBE MAYOR MEDAL MEDIA MELON MERCY MERGE ' +
  'MERIT METAL METER MIGHT MINOR MINUS MIXER MODEL MONEY MONTH MOTEL MOTOR MOUND MOUNT MOUSE ' +
  'MOUTH MOWER MUDDY MUSIC NAIVE NAVAL NERVE NEVER NEWLY NICHE NIGHT NOBLE NOISE NOISY NORTH ' +
  'NOTCH NOVEL NURSE OASIS OCEAN OFFER OFTEN OLIVE ONION OPERA ORBIT ORDER ORGAN OTHER OTTER ' +
  'OUNCE OUTER OWNER OZONE PAINT PANEL PANIC PAPER PARTY PASTA PATCH PAUSE PEACE PEACH PEARL ' +
  'PEDAL PENNY PETAL PHASE PHONE PHOTO PIANO PIECE PILOT PINCH PITCH PIVOT PIXEL PIZZA PLACE ' +
  'PLAIN PLANE PLANT PLATE PLAZA PLEAD PLUCK PLUME PLUMP POINT POLAR PORCH POUND POWER PRESS ' +
  'PRICE PRIDE PRIME PRINT PRIOR PRIZE PROBE PRONE PROOF PROSE PROUD PROVE PRUNE PULSE PUNCH ' +
  'PUPIL PUPPY PURSE QUAIL QUAKE QUART QUEEN QUERY QUEST QUEUE QUICK QUIET QUILL QUILT QUIRK ' +
  'QUITE QUOTA QUOTE RADAR RADIO RAINY RAISE RALLY RANCH RANGE RAPID RATIO RAVEN REACH REACT ' +
  'READY REALM REBEL REFER REIGN RELAX RELAY RENEW REPLY RESET RESIN RETRO REUSE RHINO RHYME ' +
  'RIDER RIDGE RIFLE RIGHT RIGID RINSE RISEN RISKY RIVAL RIVER ROAST ROBIN ROBOT ROCKY RODEO ' +
  'ROMAN ROOST ROTOR ROUGH ROUND ROUSE ROUTE ROYAL RUGBY RULER RUMOR RURAL RUSTY SAINT SALAD ' +
  'SALON SALSA SANDY SATIN SAUCE SCALE SCALP SCARE SCARF SCENE SCENT SCOOP SCOPE SCORE SCOUT ' +
  'SCRAP SCREW SCRUB SEIZE SENSE SERVE SEVEN SHACK SHADE SHAFT SHAKE SHALL SHAME SHAPE SHARE ' +
  'SHARK SHARP SHAVE SHEEP SHEER SHEET SHELF SHELL SHIFT SHINE SHINY SHIRT SHOCK SHOOK SHOOT ' +
  'SHORE SHORT SHOUT SHOVE SHRUB SHRUG SIEGE SIGHT SILKY SINCE SIREN SIXTH SIXTY SKATE SKILL ' +
  'SKIRT SKULL SLANT SLEEP SLEET SLICE SLIDE SLING SLOPE SLOTH SMALL SMART SMELL SMILE SMOKE ' +
  'SNACK SNAKE SNARE SNEAK SNIFF SNOWY SOLAR SOLID SOLVE SONIC SORRY SOUND SOUTH SPACE SPARE ' +
  'SPARK SPEAK SPEAR SPEED SPELL SPEND SPICE SPICY SPIKE SPINE SPITE SPLIT SPOKE SPOON SPORT ' +
  'SPRAY SQUAD STACK STAFF STAGE STAIR STAKE STALE STALL STAMP STAND STARE START STATE STEAK ' +
  'STEAL STEAM STEEL STEEP STEER STERN STICK STIFF STILL STING STOCK STOLE STONE STOOL STOOP ' +
  'STORE STORK STORM STORY STOVE STRAP STRAW STRAY STRIP STUDY STUFF STUMP STUNT STYLE SUGAR ' +
  'SUITE SUNNY SUPER SURGE SWAMP SWEAR SWEAT SWEEP SWEET SWELL SWIFT SWING SWIRL SWORD SWORE ' +
  'SWORN TABLE TAKEN TANGO TASTE TEACH TEETH TEMPO TENTH TEPID THANK THEFT THEIR THEME THERE ' +
  'THESE THICK THIEF THIGH THING THINK THIRD THORN THOSE THREE THREW THROW THUMB TIGER TIGHT ' +
  'TIMER TITLE TOAST TODAY TOKEN TONIC TOOTH TOPIC TORCH TOTAL TOUCH TOUGH TOWER TOXIC TRACE ' +
  'TRACK TRADE TRAIL TRAIN TRAIT TRASH TREAT TREND TRIAL TRIBE TRICK TRIED TROLL TROOP TROUT ' +
  'TRUCK TRULY TRUMP TRUNK TRUST TRUTH TULIP TUNIC TUTOR TWICE TWIRL TWIST ULCER ULTRA UNCLE ' +
  'UNDER UNION UNITE UNITY UNTIE UNTIL UPPER UPSET URBAN USAGE USHER USUAL UTTER VAGUE VALID ' +
  'VALOR VALUE VALVE VAPOR VAULT VENOM VENUE VERGE VERSE VICAR VIDEO VIGIL VIGOR VILLA VINYL ' +
  'VIOLA VIPER VIRUS VISIT VISOR VISTA VITAL VIVID VOCAL VODKA VOGUE VOICE VOTER WAGON WAIST ' +
  'WALTZ WASTE WATCH WATER WEARY WEAVE WEDGE WEIGH WEIRD WHALE WHARF WHEAT WHEEL WHERE WHICH ' +
  'WHILE WHIRL WHISK WHITE WHOLE WHOSE WIDEN WIDTH WINDY WITCH WOMAN WOMEN WORLD WORRY WORSE ' +
  'WORST WORTH WOULD WOUND WOVEN WRATH WRECK WRIST WRITE WRONG WROTE YACHT YEARN YEAST YIELD ' +
  'YOUNG YOUTH ZEBRA'
).split(' ');

const WORDS = new Set(VOCAB.map((word) => word.toLowerCase()));
const PREFIX = new Set();
for (const word of WORDS) for (let i = 1; i <= word.length; i++) PREFIX.add(word.slice(0, i));

/* ---------- the loom ---------- */

const SIZE = 7;
const CELLS = SIZE * SIZE;
const GOAL = 6;
const MIN_LEN = 4;
const MAX_LEN = 5;
const TENSION_RISE = 0.55; // per second, so an idle loom jams in about three minutes
const TENSION_HEAL = 9;
const TENSION_HURT = 6;
const FIRST_SEED = 1791;
const FILL = 'eeeeeeaaaaiiiiiiooooouuuunnnnrrrrttttlllssssddddgggbbbccmmpphhhyyffwwkkvvbxzjq';
const STEPS = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

const NEAR = Array.from({ length: CELLS }, (_, at) => {
  const row = (at / SIZE) | 0;
  const col = at % SIZE;
  const list = [];
  for (const [dr, dc] of STEPS) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r < SIZE && c >= 0 && c < SIZE) list.push(r * SIZE + c);
  }
  return list;
});

/** A small xorshift32, so a seed always gives the same loom. */
function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

function shuffled(list, rand) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = (rand() * (i + 1)) | 0;
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Walks a word through empty neighbouring cells, so the loaf always hides its own recipes. */
function plant(cells, word, rand) {
  for (let attempt = 0; attempt < 80; attempt++) {
    const start = (rand() * CELLS) | 0;
    if (cells[start]) continue;
    const path = [start];
    const taken = new Set(path);
    let ok = true;
    for (let k = 1; k < word.length && ok; k++) {
      const open = NEAR[path[path.length - 1]].filter((n) => !cells[n] && !taken.has(n));
      if (open.length === 0) ok = false;
      else {
        const next = open[(rand() * open.length) | 0];
        path.push(next);
        taken.add(next);
      }
    }
    if (!ok) continue;
    path.forEach((at, k) => { cells[at] = word[k]; });
    return true;
  }
  return false;
}

/** Every dictionary word traceable on a full loom, for the "words hiding here" count. */
function traceableAll(cells) {
  const found = new Set();
  const walk = (at, text, used) => {
    for (const next of NEAR[at]) {
      if (used.indexOf(next) >= 0) continue;
      const grown = text + cells[next];
      if (!PREFIX.has(grown)) continue;
      if (grown.length >= MIN_LEN && WORDS.has(grown)) found.add(grown);
      if (grown.length < MAX_LEN) walk(next, grown, used.concat(next));
    }
  };
  for (let i = 0; i < CELLS; i++) walk(i, cells[i], [i]);
  return found;
}

/** The first word still traceable on a dwindling loom, or null when the cloth has gone dry. */
function firstTrace(cells, spent, taken) {
  const walk = (at, text, used) => {
    for (const next of NEAR[at]) {
      if (used.indexOf(next) >= 0 || spent.has(next)) continue;
      const grown = text + cells[next];
      if (!PREFIX.has(grown)) continue;
      if (grown.length >= MIN_LEN && WORDS.has(grown) && !taken.has(grown)) return used.concat(next);
      if (grown.length < MAX_LEN) {
        const deeper = walk(next, grown, used.concat(next));
        if (deeper) return deeper;
      }
    }
    return null;
  };
  for (let i = 0; i < CELLS; i++) {
    if (spent.has(i) || !PREFIX.has(cells[i])) continue;
    const path = walk(i, cells[i], [i]);
    if (path) return path;
  }
  return null;
}

/** How many words a greedy player can still weave in a row before the loom runs dry. */
function greedyDepth(cells) {
  const spent = new Set();
  const taken = new Set();
  let depth = 0;
  while (depth < 16) {
    const path = firstTrace(cells, spent, taken);
    if (!path) break;
    taken.add(path.map((at) => cells[at]).join(''));
    path.forEach((at) => spent.add(at));
    depth += 1;
  }
  return depth;
}

/** Six seed words are laid down, the rest of the letters are drawn from a warm bag. Every loom
 *  keeps its seed words, so the cloth can always be finished; retries only aim for a loom
 *  with plenty of other words hiding in it and enough slack to survive a careless thread. */
function buildLoom(seed) {
  const rand = makeRng(seed);
  const pool = [...WORDS];
  let best = null;
  for (let attempt = 0; attempt < 60; attempt++) {
    const cells = new Array(CELLS).fill('');
    let planted = 0;
    for (const word of shuffled(pool.slice(), rand)) {
      if (planted >= GOAL + 3) break;
      if (plant(cells, word, rand)) planted++;
    }
    if (planted < GOAL + 2) continue;
    for (let i = 0; i < CELLS; i++) {
      if (!cells[i]) cells[i] = FILL[(rand() * FILL.length) | 0];
      cells[i] = cells[i].toLowerCase();
    }
    const hidden = traceableAll(cells).size;
    const slack = greedyDepth(cells);
    const score = slack * 4 + hidden;
    if (!best || score > best.score) best = { cells, hidden, score, slack };
    if (slack >= GOAL + 2 && hidden >= 24) return { cells, hidden, slack };
  }
  return best || { cells: new Array(CELLS).fill('a'), hidden: 0 };
}

/* ---------- state ---------- */

const state = {
  phase: 'title',
  cells: [],
  spent: new Set(),
  path: [],
  found: [],
  score: 0,
  tension: 0,
  hidden: 0,
  dragging: false,
  message: { text: '', tone: '' },
  log: [],
  seed: FIRST_SEED,
};

/* ---------- page ---------- */

const el = {
  board: document.getElementById('board'),
  threads: document.getElementById('threads'),
  slots: document.getElementById('slots'),
  goal: document.getElementById('goal'),
  tensionNum: document.getElementById('tension-num'),
  tensionFill: document.getElementById('tension-fill'),
  score: document.getElementById('score'),
  hidden: document.getElementById('hidden'),
  log: document.getElementById('log'),
  trace: document.getElementById('trace'),
  message: document.getElementById('message'),
  overlay: document.getElementById('overlay'),
  titleCard: document.getElementById('title-card'),
  endCard: document.getElementById('end-card'),
  endEyebrow: document.getElementById('end-eyebrow'),
  endTitle: document.getElementById('end-title'),
  endLede: document.getElementById('end-lede'),
  endWords: document.getElementById('end-words'),
  endScore: document.getElementById('end-score'),
};

const tiles = [];

function mountBoard() {
  for (let i = 0; i < CELLS; i++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.dataset.index = String(i);
    tile.setAttribute('role', 'gridcell');
    el.board.appendChild(tile);
    tiles.push(tile);
  }
  for (let i = 0; i < GOAL; i++) {
    const slot = document.createElement('li');
    slot.textContent = 'empty';
    el.slots.appendChild(slot);
  }
}

/* ---------- painting ---------- */

function paintBoard() {
  for (let i = 0; i < CELLS; i++) {
    const tile = tiles[i];
    const traced = state.path.indexOf(i);
    tile.textContent = state.cells[i] ? state.cells[i].toUpperCase() : '';
    tile.classList.toggle('spent', state.spent.has(i));
    tile.classList.toggle('traced', traced >= 0);
    if (traced >= 0) tile.dataset.step = String(traced + 1);
    else delete tile.dataset.step;
    const last = state.path[state.path.length - 1];
    tile.classList.toggle('near', traced < 0 && last !== undefined && NEAR[last].indexOf(i) >= 0);
  }
  paintThread();
}

const SVG_NS = el.threads.namespaceURI;

function paintThread() {
  const svg = el.threads;
  svg.replaceChildren();
  if (state.path.length < 2) return;
  const points = state.path.map((at) => {
    const tile = tiles[at];
    return `${tile.offsetLeft + tile.offsetWidth / 2},${tile.offsetTop + tile.offsetHeight / 2}`;
  });
  const line = document.createElementNS(SVG_NS, 'polyline');
  line.setAttribute('points', points.join(' '));
  svg.appendChild(line);
  const head = state.path[state.path.length - 1];
  const dot = document.createElementNS(SVG_NS, 'circle');
  dot.setAttribute('cx', String(tiles[head].offsetLeft + tiles[head].offsetWidth / 2));
  dot.setAttribute('cy', String(tiles[head].offsetTop + tiles[head].offsetHeight / 2));
  dot.setAttribute('r', '5');
  svg.appendChild(dot);
}

function paintRack() {
  el.goal.textContent = `${state.found.length} / ${GOAL}`;
  el.score.textContent = String(state.score);
  el.hidden.textContent = String(state.hidden);
  el.tensionNum.textContent = String(Math.round(state.tension));
  el.tensionFill.style.width = `${Math.min(100, state.tension)}%`;
  [...el.slots.children].forEach((slot, i) => {
    const woven = state.found[i];
    slot.classList.toggle('lit', Boolean(woven));
    slot.innerHTML = woven
      ? `<b>${woven.word.toUpperCase()}</b><em>+${woven.points}</em>`
      : 'empty';
  });
  el.log.innerHTML = state.log
    .map((entry) => `<li class="${entry.tone}">${entry.text}</li>`)
    .join('');
  el.trace.textContent = state.path.length
    ? state.path.map((at) => state.cells[at].toUpperCase()).join(' ')
    : '—';
  el.message.textContent = state.message.text;
  el.message.className = `message ${state.message.tone}`;
}

function note(text, tone) {
  state.message = { text, tone };
  paintRack();
}

function addLog(html, tone) {
  state.log.unshift({ text: html, tone });
  state.log = state.log.slice(0, 3);
}

/* ---------- play ---------- */

function adjacent(a, b) {
  return NEAR[a].indexOf(b) >= 0;
}

function startRound(seed) {
  const loom = buildLoom(seed);
  state.phase = 'play';
  state.seed = seed;
  state.cells = loom.cells;
  state.hidden = loom.hidden;
  state.spent = new Set();
  state.path = [];
  state.found = [];
  state.score = 0;
  state.tension = 0;
  state.dragging = false;
  state.log = [];
  state.message = { text: 'Drag across touching letters — four or five of them.', tone: '' };
  el.overlay.classList.add('hidden');
  el.titleCard.hidden = false;
  el.endCard.hidden = true;
  paintBoard();
  paintRack();
}

function beginTrace(at) {
  if (state.phase !== 'play') return;
  if (state.spent.has(at)) {
    note('That letter is spent — it left with an earlier thread.', 'bad');
    shake(at);
    return;
  }
  if (state.path.length === 0) {
    state.path = [at];
  } else {
    const last = state.path[state.path.length - 1];
    if (at === last) return;
    if (state.path.length >= 2 && state.path[state.path.length - 2] === at) {
      state.path.pop();
    } else if (state.path.indexOf(at) >= 0) {
      state.path = [at];
      note('A letter is used once per word — the trace starts again here.', 'bad');
    } else if (!adjacent(last, at)) {
      state.path = [at];
      note('Letters must touch — the trace starts again here.', 'bad');
    } else if (state.path.length >= MAX_LEN) {
      note('Five letters is a full thread. Press Enter to weave it.', 'bad');
    } else {
      state.path.push(at);
    }
  }
  paintBoard();
  paintRack();
}

function shake(at) {
  const tile = tiles[at];
  tile.classList.remove('snap');
  void tile.offsetWidth;
  tile.classList.add('snap');
}

function snapBack(path, text) {
  path.forEach(shake);
  state.tension = Math.min(100, state.tension + TENSION_HURT);
  addLog(text, 'bad');
  note(text.replace(/<[^>]+>/g, ''), 'bad');
  state.path = [];
  paintBoard();
  paintRack();
  if (state.tension >= 100) endRound('snap');
}

function weave() {
  if (state.phase !== 'play') return;
  const path = state.path.slice();
  if (path.length < MIN_LEN) {
    note('A thread needs four letters or more.', 'bad');
    state.path = [];
    paintBoard();
    paintRack();
    return;
  }
  const word = path.map((at) => state.cells[at]).join('');
  const shown = word.toUpperCase();
  if (state.found.some((thread) => thread.word === word)) {
    snapBack(path, `<b>${shown}</b> is already woven on this loom.`);
    return;
  }
  if (!WORDS.has(word)) {
    snapBack(path, `<b>${shown}</b> is not a word the loom knows.`);
    return;
  }
  const points = word.length * word.length * 3;
  state.score += points;
  state.tension = Math.max(0, state.tension - TENSION_HEAL);
  state.found.push({ word, points, path });
  path.forEach((at) => state.spent.add(at));
  addLog(`Thread lit — <b>${shown}</b>, +${points}`, 'good');
  note(`Woven: ${shown}. Its letters are spent; ${GOAL - state.found.length} thread${GOAL - state.found.length === 1 ? '' : 's'} to go.`, 'good');
  state.path = [];
  paintBoard();
  paintRack();
  if (state.found.length >= GOAL) endRound('won');
}

function endRound(kind) {
  state.phase = 'end';
  const won = kind === 'won';
  el.endEyebrow.textContent = won ? 'the cloth is finished' : 'the loom jammed';
  el.endTitle.textContent = won ? 'Six threads, woven' : 'The tension won';
  const left = state.cells.filter((_, i) => !state.spent.has(i)).length;
  el.endLede.textContent = won
    ? `${state.tension < 25 ? 'Every thread lit with the loom barely warm' : `Every thread lit with ${Math.round(state.tension)} tension to spare`} — ${left} letters still waiting on the warp.`
    : `Tension reached 100 with ${state.found.length} of ${GOAL} threads woven and ${state.score} points on the cloth. The trace is still yours to restart.`;
  el.endWords.innerHTML = state.found
    .map((thread) => `<li>${thread.word.toUpperCase()}<small>+${thread.points}</small></li>`)
    .join('') || '<li class="missed">no thread lit</li>';
  el.endScore.textContent = String(state.score);
  el.overlay.classList.remove('hidden');
  el.titleCard.hidden = true;
  el.endCard.hidden = false;
}

/* ---------- pointer and keys ---------- */

function tileAt(node) {
  const tile = node instanceof Element ? node.closest('.tile') : null;
  return tile ? Number(tile.dataset.index) : -1;
}

el.board.addEventListener('pointerdown', (event) => {
  if (state.phase !== 'play') return;
  const at = tileAt(event.target);
  if (at < 0) return;
  event.preventDefault();
  state.dragging = true;
  beginTrace(at);
});

el.board.addEventListener('pointerover', (event) => {
  if (!state.dragging || state.phase !== 'play') return;
  const at = tileAt(event.target);
  if (at < 0) return;
  beginTrace(at);
});

window.addEventListener('pointerup', () => {
  if (!state.dragging) return;
  state.dragging = false;
  if (state.path.length >= MIN_LEN) weave();
});

window.addEventListener('keydown', (event) => {
  if (state.phase !== 'play') {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      startRound(state.phase === 'title' ? FIRST_SEED : Math.floor(Math.random() * 1e9));
    }
    return;
  }
  const key = event.key.toUpperCase();
  if (key.length === 1 && key >= 'A' && key <= 'Z') {
    const last = state.path[state.path.length - 1];
    const candidates = [];
    for (let i = 0; i < CELLS; i++) {
      if (state.spent.has(i) || state.cells[i] !== key.toLowerCase()) continue;
      if (state.path.indexOf(i) >= 0) continue;
      if (last === undefined || adjacent(last, i)) candidates.push(i);
    }
    if (candidates.length === 0) {
      note(last === undefined ? `No live ${key} on the loom.` : `No ${key} touching the last letter.`, 'bad');
      return;
    }
    event.preventDefault();
    beginTrace(candidates[0]);
    return;
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    weave();
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    state.path.pop();
    paintBoard();
    paintRack();
  } else if (event.key === 'Escape') {
    state.path = [];
    note('Trace cleared.', '');
    paintBoard();
    paintRack();
  }
});

/* ---------- the clock ---------- */

let lastFrame = 0;

function frame(now) {
  const dt = lastFrame ? Math.min(0.08, (now - lastFrame) / 1000) : 0;
  lastFrame = now;
  if (state.phase === 'play') {
    state.tension += TENSION_RISE * dt;
    if (state.tension >= 100) {
      state.tension = 100;
      paintRack();
      endRound('snap');
    } else {
      el.tensionNum.textContent = String(Math.round(state.tension));
      el.tensionFill.style.width = `${state.tension}%`;
    }
  }
  requestAnimationFrame(frame);
}

/* ---------- start ---------- */

mountBoard();
document.getElementById('start').addEventListener('click', () => startRound(FIRST_SEED));
document.getElementById('again').addEventListener('click', () => startRound(Math.floor(Math.random() * 1e9)));
const preview = buildLoom(FIRST_SEED);
state.cells = preview.cells;
state.hidden = preview.hidden;
paintBoard();
paintRack();
requestAnimationFrame(frame);

// A small handle for the console and for scripts that take screenshots of a real round.
window.wordLoom = {
  state,
  words: WORDS,
  start: startRound,
  weavePath: (path) => {
    state.path = path.slice();
    paintBoard();
    weave();
  },
};
