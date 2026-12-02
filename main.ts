// Nonogram solver: exact line DP propagation (worklist, incremental) +
// loopy BP beliefs for branch ordering + depth-first search.
// Deterministic: no clock, no randomness, fixed iteration order.
// Work budget counted in line solves (never wall-clock).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const U = 0, F = 1, E = 2;

let work = 0; // solveLine calls in the current puzzle
let over = false;
const WORK_CAP = 1500000; // per puzzle, in line solves

// Scratch (max line 70, max blocks ~35, max grid 70*70).
const preF = new Int32Array(71), preE = new Int32Array(71);
const fwd = new Uint8Array(36 * 71), bwd = new Uint8Array(36 * 72);
const mark = new Int32Array(71);
const rb = new Int8Array(70), cb = new Int8Array(70);
const out = new Int8Array(70);
// Weighted-marginal scratch.
const fwdF = new Float64Array(36 * 71), bwdF = new Float64Array(36 * 72);
const lwA = new Float64Array(71), leA = new Float64Array(71);
// BP state (max grid 70*70).
const lr = new Float64Array(4900), lc = new Float64Array(4900), bel = new Float64Array(4900);
const prL = new Float64Array(70), post = new Float64Array(70);
// Propagation worklist: circular buffers of 128. Each line appears at most
// once (inR/inC flags), and there are at most 70 rows / 70 columns, so the
// buffers can never overflow.
const qR = new Int32Array(128), qC = new Int32Array(128);
const inR = new Uint8Array(70), inC = new Uint8Array(70);
let qRh = 0, qRt = 0, qCh = 0, qCt = 0;

function parse(text) {
  const L = text.trim().split('\n');
  const [W, H] = L[0].split(' ').map(Number);
  const clue = (l) => (l.trim() === '0' ? [] : l.trim().split(' ').map(Number));
  return { W, H, rows: L.slice(1, 1 + H).map(clue), cols: L.slice(1 + H, 1 + H + W).map(clue) };
}

// Solve one line exactly. line: Int8Array of U/F/E, clue: block lengths.
// out: settled cells. Returns false on contradiction.
function solveLine(line, clue) {
  const L = line.length, k = clue.length;
  work++;
  // Zero only the used region: stale 1s outside it would fake placements.
  fwd.fill(0, 0, (k + 1) * (L + 1));
  bwd.fill(0, 0, (k + 1) * (L + 2));
  for (let i = 0; i < L; i++) {
    preF[i + 1] = preF[i] + (line[i] === F ? 1 : 0);
    preE[i + 1] = preE[i] + (line[i] === E ? 1 : 0);
  }
  const W1 = L + 1;
  const f0 = 0;
  for (let i = 0; i <= L; i++) fwd[f0 + i] = preF[i] === 0 ? 1 : 0;
  for (let j = 1; j <= k; j++) {
    const len = clue[j - 1], base = j * W1, pb = (j - 1) * W1;
    for (let i = 1; i <= L; i++) {
      let ok = fwd[base + i - 1] === 1 && line[i - 1] !== F;
      const s = i - len;
      if (!ok && s >= 0 && preE[i] - preE[s] === 0) {
        ok = j === 1 ? fwd[s] === 1 : s >= 1 && line[s - 1] !== F && fwd[pb + s - 1] === 1;
      }
      fwd[base + i] = ok ? 1 : 0;
    }
  }
  if (fwd[k * W1 + L] !== 1) return false;
  const W2 = L + 2;
  for (let i = 0; i <= L; i++) bwd[k * W2 + i] = preF[L] - preF[i] === 0 ? 1 : 0;
  for (let j = k - 1; j >= 0; j--) {
    const len = clue[j], base = j * W2;
    for (let i = L - 1; i >= 0; i--) {
      let ok = line[i] !== F && bwd[base + i + 1] === 1;
      const e = i + len;
      if (!ok && e <= L && preE[e] - preE[i] === 0) {
        ok = j === k - 1 ? bwd[k * W2 + e] === 1 : e < L && line[e] !== F && bwd[(j + 1) * W2 + e + 1] === 1;
      }
      bwd[base + i] = ok ? 1 : 0;
    }
  }
  for (let i = 0; i <= L; i++) mark[i] = 0;
  for (let j = 0; j < k; j++) {
    const len = clue[j];
    for (let s = 0; s + len <= L; s++) {
      if (preE[s + len] - preE[s] !== 0) continue;
      const e = s + len;
      const left = j === 0 ? fwd[s] === 1 : s >= 1 && line[s - 1] !== F && fwd[j * W1 + s - 1] === 1;
      if (!left) continue;
      const right = j === k - 1 ? bwd[k * W2 + e] === 1 : e < L && line[e] !== F && bwd[(j + 1) * W2 + e + 1] === 1;
      if (!right) continue;
      mark[s]++;
      mark[e]--;
    }
  }
  let run = 0;
  for (let c = 0; c < L; c++) {
    run += mark[c];
    if (line[c] !== U) { out[c] = line[c]; continue; }
    let ce = false;
    for (let j = 0; j <= k; j++) {
      if (fwd[j * W1 + c] === 1 && bwd[j * W2 + c + 1] === 1) { ce = true; break; }
    }
    const cf = run > 0;
    if (!ce && !cf) return false;
    out[c] = ce && cf ? U : cf ? F : E;
  }
  return true;
}

// Weighted posterior marginals for one line. False on contradiction.
function wmarg(line, clue, prior, outP) {
  const L = line.length, k = clue.length;
  work++;
  fwdF.fill(0, 0, (k + 1) * (L + 1));
  bwdF.fill(0, 0, (k + 1) * (L + 2));
  lwA[0] = 0;
  leA[0] = 0;
  for (let i = 0; i < L; i++) {
    let w = prior[i];
    if (w < 1e-9) w = 1e-9;
    else if (w > 1 - 1e-9) w = 1 - 1e-9;
    lwA[i + 1] = lwA[i] + Math.log(w);
    leA[i + 1] = leA[i] + Math.log(1 - w);
    preF[i + 1] = preF[i] + (line[i] === F ? 1 : 0);
    preE[i + 1] = preE[i] + (line[i] === E ? 1 : 0);
  }
  const W1 = L + 1;
  for (let i = 0; i <= L; i++) fwdF[i] = preF[i] === 0 ? Math.exp(leA[i] - leA[0]) : 0;
  for (let j = 1; j <= k; j++) {
    const len = clue[j - 1], base = j * W1;
    for (let i = 1; i <= L; i++) {
      let v = line[i - 1] !== F ? (1 - prior[i - 1]) * fwdF[base + i - 1] : 0;
      const s = i - len;
      if (s >= 0 && preE[i] - preE[s] === 0) {
        v += Math.exp(lwA[i] - lwA[s]) * (j === 1 ? fwdF[s] : s >= 1 && line[s - 1] !== F ? (1 - prior[s - 1]) * fwdF[(j - 1) * W1 + s - 1] : 0);
      }
      fwdF[base + i] = v;
    }
  }
  const T = fwdF[k * W1 + L];
  if (T === 0) return false;
  const W2 = L + 2;
  for (let i = 0; i <= L; i++) bwdF[k * W2 + i] = preF[L] - preF[i] === 0 ? Math.exp(leA[L] - leA[i]) : 0;
  for (let j = k - 1; j >= 0; j--) {
    const len = clue[j], base = j * W2;
    for (let i = L - 1; i >= 0; i--) {
      let v = line[i] !== F ? (1 - prior[i]) * bwdF[base + i + 1] : 0;
      const e = i + len;
      if (e <= L && preE[e] - preE[i] === 0) {
        v += Math.exp(lwA[e] - lwA[i]) * (j === k - 1 ? bwdF[k * W2 + e] : e < L && line[e] !== F ? (1 - prior[e]) * bwdF[(j + 1) * W2 + e + 1] : 0);
      }
      bwdF[base + i] = v;
    }
  }
  for (let c = 0; c < L; c++) {
    if (line[c] === F) { outP[c] = 1; continue; }
    if (line[c] === E) { outP[c] = 0; continue; }
    let peC = 0;
    for (let j = 0; j <= k; j++) peC += fwdF[j * W1 + c] * bwdF[j * W2 + c + 1];
    outP[c] = 1 - (1 - prior[c]) * peC / T;
  }
  return true;
}

function pushR(y) { if (!inR[y]) { inR[y] = 1; qR[qRt++ & 127] = y; } }
function pushC(x) { if (!inC[x]) { inC[x] = 1; qC[qCt++ & 127] = x; } }
function clearQueues() {
  for (let i = qRh; i < qRt; i++) inR[qR[i & 127]] = 0;
  for (let i = qCh; i < qCt; i++) inC[qC[i & 127]] = 0;
  qRh = qRt = qCh = qCt = 0;
}

// Drain the worklist. Grid mutated in place. Returns [status, unk]:
// 0 solved, 1 stuck, 2 contradiction, 3 budget-abort.
function propagate(p, grid, unk) {
  const { W, H, rows, cols } = p;
  while (qRh < qRt || qCh < qCt) {
    if (work > WORK_CAP) { over = true; clearQueues(); return [3, unk]; }
    while (qRh < qRt) {
      const y = qR[qRh++ & 127];
      inR[y] = 0;
      // No hasU skip: a full line must still be solved (verified) — its
      // last cell may have been set by branching, never checked since.
      for (let x = 0; x < W; x++) rb[x] = grid[y * W + x];
      if (!solveLine(rb.subarray(0, W), rows[y])) { clearQueues(); return [2, unk]; }
      for (let x = 0; x < W; x++) {
        if (out[x] !== rb[x]) {
          if (rb[x] === U) unk--;
          grid[y * W + x] = out[x];
          pushC(x);
        }
      }
      if (work > WORK_CAP) { over = true; clearQueues(); return [3, unk]; }
    }
    while (qCh < qCt) {
      const x = qC[qCh++ & 127];
      inC[x] = 0;
      // No hasU skip: see row loop above.
      for (let y = 0; y < H; y++) cb[y] = grid[y * W + x];
      if (!solveLine(cb.subarray(0, H), cols[x])) { clearQueues(); return [2, unk]; }
      for (let y = 0; y < H; y++) {
        if (out[y] !== cb[y]) {
          if (cb[y] === U) unk--;
          grid[y * W + x] = out[y];
          pushR(y);
        }
      }
      if (work > WORK_CAP) { over = true; clearQueues(); return [3, unk]; }
    }
  }
  return [unk === 0 ? 0 : 1, unk];
}

function seedAll(p) {
  for (let y = 0; y < p.H; y++) pushR(y);
  for (let x = 0; x < p.W; x++) pushC(x);
}

const sig = (x) => 1 / (1 + Math.exp(-x));
function logit(p) {
  if (p < 1e-9) p = 1e-9;
  else if (p > 1 - 1e-9) p = 1 - 1e-9;
  return Math.log(p / (1 - p));
}
const clampLo = (x) => (x > 14 ? 14 : x < -14 ? -14 : x);

// Loopy BP at the root only: fills bel[] for branch ordering.
function runBP(p, grid, rounds) {
  const { W, H, rows, cols } = p;
  const N = W * H;
  for (let round = 0; round < rounds; round++) {
    let maxD = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) { rb[x] = grid[y * W + x]; prL[x] = sig(lc[y * W + x]); }
      if (!wmarg(rb.subarray(0, W), rows[y], prL, post)) return false;
      for (let x = 0; x < W; x++) {
        if (grid[y * W + x] !== U) continue;
        lr[y * W + x] = 0.5 * lr[y * W + x] + 0.5 * clampLo(logit(post[x]) - lc[y * W + x]);
      }
    }
    for (let x = 0; x < W; x++) {
      for (let y = 0; y < H; y++) { cb[y] = grid[y * W + x]; prL[y] = sig(lr[y * W + x]); }
      if (!wmarg(cb.subarray(0, H), cols[x], prL, post)) return false;
      for (let y = 0; y < H; y++) {
        if (grid[y * W + x] !== U) continue;
        lc[y * W + x] = 0.5 * lc[y * W + x] + 0.5 * clampLo(logit(post[y]) - lr[y * W + x]);
      }
    }
    for (let i = 0; i < N; i++) {
      if (grid[i] !== U) { bel[i] = grid[i] === F ? 1 : 0; continue; }
      const b = sig(lr[i] + lc[i]);
      const d = Math.abs(b - bel[i]);
      if (d > maxD) maxD = d;
      bel[i] = b;
    }
    if (maxD < 1e-3) break;
    if (work > WORK_CAP) break;
  }
  return true;
}

// Branch cell: the globally BP-most-certain unknown cell. (Branching on
// the most-constrained LINE's cells first fills one short line before any
// other line is checked — a wrong early guess there dooms the whole row
// and is only detected ~20 levels deep.)
function pickCell(p, grid) {
  let cell = -1, cert = -1;
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] !== U) continue;
    const c = Math.abs(bel[i] - 0.5);
    if (c > cert) { cert = c; cell = i; }
  }
  return cell;
}

// Depth-first search with an explicit stack (recursion would blow the
// call stack: a branch path can be ~4000 cells deep). Each frame's grid is
// already propagated on entry; `next` counts values tried at its cell.
function dfs(p, grid0, unk0) {
  const stack = [{ g: grid0, unk: unk0, cell: -1, next: 0, ord: null }];
  let nodes = 0, maxDepth = 0, backtracks = 0;
  while (stack.length > 0) {
    if (over) return null;
    const fr = stack[stack.length - 1];
    if (fr.unk === 0) { if (process.env.DEBUG) console.error('dfs solved nodes=' + nodes + ' maxDepth=' + maxDepth); return fr.g; }
    if (fr.cell < 0) {
      fr.cell = pickCell(p, fr.g);
      if (fr.cell < 0) { stack.pop(); continue; }
      fr.ord = bel[fr.cell] >= 0.5 ? [F, E] : [E, F];
      nodes++;
      if (stack.length > maxDepth) maxDepth = stack.length;
    }
    if (fr.next >= 2) { backtracks++; stack.pop(); continue; }
    const v = fr.ord[fr.next++];
    const y = (fr.cell / p.W) | 0, x = fr.cell % p.W;
    const g = fr.g.slice();
    g[fr.cell] = v;
    pushR(y);
    pushC(x);
    const [st, unk2] = propagate(p, g, fr.unk - 1);
    if (st === 0) { if (process.env.DEBUG) console.error('dfs solved nodes=' + nodes + ' maxDepth=' + maxDepth); return g; }
    if (st === 1) stack.push({ g, unk: unk2, cell: -1, next: 0, ord: null });
    if (over) return null;
  }
  if (process.env.DEBUG) console.error('dfs nodes=' + nodes + ' maxDepth=' + maxDepth + ' backtracks=' + backtracks + ' finalDepth=' + stack.length);
  return null;
}

// Independent verification: count the blocks of each row/column directly
// and compare with the clues. Never trust the search's own bookkeeping.
function verifyGrid(p, grid) {
  const { W, H, rows, cols } = p;
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  for (let y = 0; y < H; y++) {
    const blocks = [];
    let run = 0;
    for (let x = 0; x < W; x++) {
      if (grid[y * W + x] === F) run++;
      else if (run > 0) { blocks.push(run); run = 0; }
    }
    if (run > 0) blocks.push(run);
    if (!same(blocks, rows[y])) return false;
  }
  for (let x = 0; x < W; x++) {
    const blocks = [];
    let run = 0;
    for (let y = 0; y < H; y++) {
      if (grid[y * W + x] === F) run++;
      else if (run > 0) { blocks.push(run); run = 0; }
    }
    if (run > 0) blocks.push(run);
    if (!same(blocks, cols[x])) return false;
  }
  return true;
}

function solve(p) {
  const grid = new Int8Array(p.W * p.H);
  work = 0;
  over = false;
  lr.fill(0);
  lc.fill(0);
  bel.fill(0.5);
  let unk = p.W * p.H;
  seedAll(p);
  const [st, unk2] = propagate(p, grid, unk);
  if (st === 0) return grid;
  if (st !== 1) return grid;
  unk = unk2;
  if (process.env.DEBUG) console.error('root unk=' + unk + ' work=' + work);
  runBP(p, grid, 30);
  const r = dfs(p, grid, unk);
  if (r && verifyGrid(p, r)) return r;
  if (r && process.env.DEBUG) console.error('VERIFY FAILED — returning partial grid');
  return grid;
}

for (const id of readdirSync(I).sort()) {
  const p = parse(readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
  const grid = solve(p);
  if (process.env.DEBUG) console.error(id, 'work=' + work, 'over=' + over);
  const rows = [];
  for (let y = 0; y < p.H; y++) {
    let s = '';
    for (let x = 0; x < p.W; x++) s += grid[y * p.W + x] === F ? '#' : '.';
    rows.push(s);
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), rows.join('\n') + '\n');
}
