import * as fs from 'node:fs';
import { join } from 'node:path';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
let work = 0, over = false;
const CAP = 60000;
const aF = new Int32Array(71), aE = new Int32Array(71);
const fw = new Uint8Array(36 * 71), bw = new Uint8Array(36 * 72);
const mk = new Int32Array(71);
const rb = new Int8Array(70), cb = new Int8Array(70), ou = new Int8Array(70);
const fwF = new Float64Array(36 * 71), bwF = new Float64Array(36 * 72);
const lw = new Float64Array(71), le = new Float64Array(71);
const lr = new Float64Array(4900), lc = new Float64Array(4900), be = new Float64Array(4900);
const pr = new Float64Array(70), po = new Float64Array(70);
const qq = new Int32Array(256), iq = new Uint8Array(200);
let qh = 0, qt = 0;
function ps(t) {
  const L = t.trim().split('\n'), wh = L[0].split(' ').map(Number), W = wh[0], H = wh[1];
  const cl = l => (l.trim() === '0' ? [] : l.trim().split(' ').map(Number));
  return { W, H, r: L.slice(1, 1 + H).map(cl), c: L.slice(1 + H, 1 + H + W).map(cl) };
}
function sl(li, cl) {
  const L = li.length, k = cl.length;
  work++;
  fw.fill(0, 0, (k + 1) * (L + 1)); bw.fill(0, 0, (k + 1) * (L + 2));
  for (let i = 0; i < L; i++) { aF[i + 1] = aF[i] + (li[i] === 1 ? 1 : 0); aE[i + 1] = aE[i] + (li[i] === 2 ? 1 : 0); }
  const W1 = L + 1;
  for (let i = 0; i <= L; i++) fw[i] = aF[i] === 0 ? 1 : 0;
  for (let j = 1; j <= k; j++) {
    const n = cl[j - 1], b0 = j * W1, p0 = (j - 1) * W1;
    for (let i = 1; i <= L; i++) {
      let ok = fw[b0 + i - 1] === 1 && li[i - 1] !== 1;
      const s = i - n;
      if (!ok && s >= 0 && aE[i] - aE[s] === 0) ok = j === 1 ? fw[s] === 1 : s >= 1 && li[s - 1] !== 1 && fw[p0 + s - 1] === 1;
      fw[b0 + i] = ok ? 1 : 0;
    }
  }
  if (fw[k * W1 + L] !== 1) return false;
  const W2 = L + 2;
  for (let i = 0; i <= L; i++) bw[k * W2 + i] = aF[L] - aF[i] === 0 ? 1 : 0;
  for (let j = k - 1; j >= 0; j--) {
    const n = cl[j], b0 = j * W2;
    for (let i = L - 1; i >= 0; i--) {
      let ok = li[i] !== 1 && bw[b0 + i + 1] === 1;
      const e = i + n;
      if (!ok && e <= L && aE[e] - aE[i] === 0) ok = j === k - 1 ? bw[k * W2 + e] === 1 : e < L && li[e] !== 1 && bw[(j + 1) * W2 + e + 1] === 1;
      bw[b0 + i] = ok ? 1 : 0;
    }
  }
  for (let i = 0; i <= L; i++) mk[i] = 0;
  for (let j = 0; j < k; j++) {
    const n = cl[j];
    for (let s = 0; s + n <= L; s++) {
      if (aE[s + n] - aE[s] !== 0) continue;
      const e = s + n;
      const lf = j === 0 ? fw[s] === 1 : s >= 1 && li[s - 1] !== 1 && fw[j * W1 + s - 1] === 1;
      if (!lf) continue;
      const rt = j === k - 1 ? bw[k * W2 + e] === 1 : e < L && li[e] !== 1 && bw[(j + 1) * W2 + e + 1] === 1;
      if (!rt) continue;
      mk[s]++; mk[e]--;
    }
  }
  let rn = 0;
  for (let x = 0; x < L; x++) {
    rn += mk[x];
    if (li[x] !== 0) { ou[x] = li[x]; continue; }
    let ce = false;
    for (let j = 0; j <= k; j++) if (fw[j * W1 + x] === 1 && bw[j * W2 + x + 1] === 1) { ce = true; break; }
    const cf = rn > 0;
    if (!ce && !cf) return false;
    ou[x] = ce && cf ? 0 : cf ? 1 : 2;
  }
  return true;
}
function wm(li, cl, prr, oP) {
  const L = li.length, k = cl.length;
  work++;
  fwF.fill(0, 0, (k + 1) * (L + 1)); bwF.fill(0, 0, (k + 1) * (L + 2));
  lw[0] = 0; le[0] = 0;
  for (let i = 0; i < L; i++) {
    let w = prr[i];
    if (w < 1e-9) w = 1e-9; else if (w > 1 - 1e-9) w = 1 - 1e-9;
    lw[i + 1] = lw[i] + Math.log(w); le[i + 1] = le[i] + Math.log(1 - w);
    aF[i + 1] = aF[i] + (li[i] === 1 ? 1 : 0); aE[i + 1] = aE[i] + (li[i] === 2 ? 1 : 0);
  }
  const W1 = L + 1;
  for (let i = 0; i <= L; i++) fwF[i] = aF[i] === 0 ? Math.exp(le[i] - le[0]) : 0;
  for (let j = 1; j <= k; j++) {
    const n = cl[j - 1], b0 = j * W1;
    for (let i = 1; i <= L; i++) {
      let v = li[i - 1] !== 1 ? (1 - prr[i - 1]) * fwF[b0 + i - 1] : 0;
      const s = i - n;
      if (s >= 0 && aE[i] - aE[s] === 0) v += Math.exp(lw[i] - lw[s]) * (j === 1 ? fwF[s] : s >= 1 && li[s - 1] !== 1 ? (1 - prr[s - 1]) * fwF[(j - 1) * W1 + s - 1] : 0);
      fwF[b0 + i] = v;
    }
  }
  const T = fwF[k * W1 + L];
  if (T === 0) return false;
  const W2 = L + 2;
  for (let i = 0; i <= L; i++) bwF[k * W2 + i] = aF[L] - aF[i] === 0 ? Math.exp(le[L] - le[i]) : 0;
  for (let j = k - 1; j >= 0; j--) {
    const n = cl[j], b0 = j * W2;
    for (let i = L - 1; i >= 0; i--) {
      let v = li[i] !== 1 ? (1 - prr[i]) * bwF[b0 + i + 1] : 0;
      const e = i + n;
      if (e <= L && aE[e] - aE[i] === 0) v += Math.exp(lw[e] - lw[i]) * (j === k - 1 ? bwF[k * W2 + e] : e < L && li[e] !== 1 ? (1 - prr[e]) * bwF[(j + 1) * W2 + e + 1] : 0);
      bwF[b0 + i] = v;
    }
  }
  for (let x = 0; x < L; x++) {
    if (li[x] === 1) { oP[x] = 1; continue; }
    if (li[x] === 2) { oP[x] = 0; continue; }
    let pe = 0;
    for (let j = 0; j <= k; j++) pe += fwF[j * W1 + x] * bwF[j * W2 + x + 1];
    oP[x] = 1 - (1 - prr[x]) * pe / T;
  }
  return true;
}
function ph(id) { if (!iq[id]) { iq[id] = 1; qq[qt++ & 255] = id; } }
function cq() { for (let i = qh; i < qt; i++) iq[qq[i & 255]] = 0; qh = qt = 0; }
function pg(p, g, unk) {
  const { W, H, r, c } = p;
  while (qh < qt) {
    if (work > CAP) { over = true; cq(); return [3, unk]; }
    const id = qq[qh++ & 255];
    iq[id] = 0;
    if (id < 128) {
      const y = id;
      for (let x = 0; x < W; x++) rb[x] = g[y * W + x];
      if (!sl(rb.subarray(0, W), r[y])) { cq(); return [2, unk]; }
      for (let x = 0; x < W; x++) if (ou[x] !== rb[x]) { if (rb[x] === 0) unk--; g[y * W + x] = ou[x]; ph(128 + x); }
    } else {
      const x = id - 128;
      for (let y = 0; y < H; y++) cb[y] = g[y * W + x];
      if (!sl(cb.subarray(0, H), c[x])) { cq(); return [2, unk]; }
      for (let y = 0; y < H; y++) if (ou[y] !== cb[y]) { if (cb[y] === 0) unk--; g[y * W + x] = ou[y]; ph(y); }
    }
    if (work > CAP) { over = true; cq(); return [3, unk]; }
  }
  return [unk === 0 ? 0 : 1, unk];
}
const sg = x => 1 / (1 + Math.exp(-x));
const lg = p => { if (p < 1e-9) p = 1e-9; else if (p > 1 - 1e-9) p = 1 - 1e-9; return Math.log(p / (1 - p)); };
const cl2 = x => (x > 14 ? 14 : x < -14 ? -14 : x);
function bp(p, g, R) {
  const { W, H, r, c } = p, N = W * H;
  for (let t = 0; t < R; t++) {
    let md = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) { rb[x] = g[y * W + x]; pr[x] = sg(lc[y * W + x]); }
      if (!wm(rb.subarray(0, W), r[y], pr, po)) return false;
      for (let x = 0; x < W; x++) { if (g[y * W + x] !== 0) continue; lr[y * W + x] = 0.5 * lr[y * W + x] + 0.5 * cl2(lg(po[x]) - lc[y * W + x]); }
    }
    for (let x = 0; x < W; x++) {
      for (let y = 0; y < H; y++) { cb[y] = g[y * W + x]; pr[y] = sg(lr[y * W + x]); }
      if (!wm(cb.subarray(0, H), c[x], pr, po)) return false;
      for (let y = 0; y < H; y++) { if (g[y * W + x] !== 0) continue; lc[y * W + x] = 0.5 * lc[y * W + x] + 0.5 * cl2(lg(po[y]) - lr[y * W + x]); }
    }
    for (let i = 0; i < N; i++) {
      if (g[i] !== 0) { be[i] = g[i] === 1 ? 1 : 0; continue; }
      const b = sg(lr[i] + lc[i]), d = Math.abs(b - be[i]);
      if (d > md) md = d;
      be[i] = b;
    }
    if (md < 1e-3) break;
    if (work > CAP) break;
  }
  return true;
}
function pk(p, g) {
  let cl = -1, ct = -1;
  for (let i = 0; i < g.length; i++) {
    if (g[i] !== 0) continue;
    const q = Math.abs(be[i] - 0.5);
    if (q > ct) { ct = q; cl = i; }
  }
  return cl;
}
function df(p, g0, u0) {
  const st = [{ g: g0, u: u0, cl: -1, nx: 0, od: null }];
  while (st.length > 0) {
    if (over) return null;
    const fr = st[st.length - 1];
    if (fr.u === 0) return fr.g;
    if (fr.cl < 0) {
      fr.cl = pk(p, fr.g);
      if (fr.cl < 0) { st.pop(); continue; }
      fr.od = be[fr.cl] >= 0.5 ? [1, 2] : [2, 1];
    }
    if (fr.nx >= 2) { st.pop(); continue; }
    const v = fr.od[fr.nx++];
    const y = (fr.cl / p.W) | 0, x = fr.cl % p.W;
    const g = fr.g.slice();
    g[fr.cl] = v;
    ph(y); ph(128 + x);
    const [s2, u2] = pg(p, g, fr.u - 1);
    if (s2 === 0) return g;
    if (s2 === 1) st.push({ g, u: u2, cl: -1, nx: 0, od: null });
    if (over) return null;
  }
  return null;
}
function sv(p) {
  const g = new Int8Array(p.W * p.H);
  work = 0; over = false; lr.fill(0); lc.fill(0); be.fill(0.5);
  let unk = p.W * p.H;
  for (let y = 0; y < p.H; y++) ph(y);
  for (let x = 0; x < p.W; x++) ph(128 + x);
  const [s0, u2] = pg(p, g, unk);
  if (s0 === 0) return g;
  if (s0 !== 1) return g;
  unk = u2;
  bp(p, g, 150);
  const rr = df(p, g, unk);
  if (rr) return rr;
  return g;
}
for (const id of fs.readdirSync(I).sort()) {
  const p = ps(fs.readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
  const g = sv(p);
  const rows = [];
  for (let y = 0; y < p.H; y++) {
    let s = '';
    for (let x = 0; x < p.W; x++) s += g[y * p.W + x] === 1 ? '#' : '.';
    rows.push(s);
  }
  fs.mkdirSync(join(O, id), { recursive: true });
  fs.writeFileSync(join(O, id, 'solution.txt'), rows.join('\n') + '\n');
}
