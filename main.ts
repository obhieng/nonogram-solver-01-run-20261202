import * as fs from 'node:fs';
import { join } from 'node:path';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const e = Math.exp, l = Math.log;
let work = 0, over = false, W = 0, H = 0, R = null, C = null;
const aF = new Int32Array(71), aE = new Int32Array(71);
const fw = new Float64Array(36 * 71), bw = new Float64Array(36 * 72);
const mk = new Int32Array(71);
const rb = new Int8Array(70), cb = new Int8Array(70), ou = new Int8Array(70);
const lw = new Float64Array(71), le = new Float64Array(71);
const lr = new Float64Array(4900), lc = new Float64Array(4900), be = new Float64Array(4900);
const pr = new Float64Array(70), po = new Float64Array(70);
const qq = new Int32Array(256), iq = new Uint8Array(200);
let qh = 0, qt = 0;
const lg = p => { if (p < 1e-9) p = 1e-9; else if (p > 1 - 1e-9) p = 1 - 1e-9; return l(p / (1 - p)); };
function ps(t) {
  const L = t.trim().split('\n'), wh = L[0].split(' ').map(Number);
  W = wh[0]; H = wh[1];
  const cl = s => (s.trim() === '0' ? [] : s.trim().split(' ').map(Number));
  R = L.slice(1, 1 + H).map(cl); C = L.slice(1 + H, 1 + H + W).map(cl);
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
      const en = i + n;
      if (!ok && en <= L && aE[en] - aE[i] === 0) ok = j === k - 1 ? bw[k * W2 + en] === 1 : en < L && li[en] !== 1 && bw[(j + 1) * W2 + en + 1] === 1;
      bw[b0 + i] = ok ? 1 : 0;
    }
  }
  for (let i = 0; i <= L; i++) mk[i] = 0;
  for (let j = 0; j < k; j++) {
    const n = cl[j];
    for (let s = 0; s + n <= L; s++) {
      if (aE[s + n] - aE[s] !== 0) continue;
      const en = s + n;
      const lf = j === 0 ? fw[s] === 1 : s >= 1 && li[s - 1] !== 1 && fw[j * W1 + s - 1] === 1;
      if (!lf) continue;
      const rt = j === k - 1 ? bw[k * W2 + en] === 1 : en < L && li[en] !== 1 && bw[(j + 1) * W2 + en + 1] === 1;
      if (!rt) continue;
      mk[s]++; mk[en]--;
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
  fw.fill(0, 0, (k + 1) * (L + 1)); bw.fill(0, 0, (k + 1) * (L + 2));
  lw[0] = 0; le[0] = 0;
  for (let i = 0; i < L; i++) {
    let w = prr[i];
    if (w < 1e-9) w = 1e-9; else if (w > 1 - 1e-9) w = 1 - 1e-9;
    lw[i + 1] = lw[i] + l(w); le[i + 1] = le[i] + l(1 - w);
    aF[i + 1] = aF[i] + (li[i] === 1 ? 1 : 0); aE[i + 1] = aE[i] + (li[i] === 2 ? 1 : 0);
  }
  const W1 = L + 1;
  for (let i = 0; i <= L; i++) fw[i] = aF[i] === 0 ? e(le[i] - le[0]) : 0;
  for (let j = 1; j <= k; j++) {
    const n = cl[j - 1], b0 = j * W1;
    for (let i = 1; i <= L; i++) {
      let v = li[i - 1] !== 1 ? (1 - prr[i - 1]) * fw[b0 + i - 1] : 0;
      const s = i - n;
      if (s >= 0 && aE[i] - aE[s] === 0) v += e(lw[i] - lw[s]) * (j === 1 ? fw[s] : s >= 1 && li[s - 1] !== 1 ? (1 - prr[s - 1]) * fw[(j - 1) * W1 + s - 1] : 0);
      fw[b0 + i] = v;
    }
  }
  const T = fw[k * W1 + L];
  if (T === 0) return false;
  const W2 = L + 2;
  for (let i = 0; i <= L; i++) bw[k * W2 + i] = aF[L] - aF[i] === 0 ? e(le[L] - le[i]) : 0;
  for (let j = k - 1; j >= 0; j--) {
    const n = cl[j], b0 = j * W2;
    for (let i = L - 1; i >= 0; i--) {
      let v = li[i] !== 1 ? (1 - prr[i]) * bw[b0 + i + 1] : 0;
      const en = i + n;
      if (en <= L && aE[en] - aE[i] === 0) v += e(lw[en] - lw[i]) * (j === k - 1 ? bw[k * W2 + en] : en < L && li[en] !== 1 ? (1 - prr[en]) * bw[(j + 1) * W2 + en + 1] : 0);
      bw[b0 + i] = v;
    }
  }
  for (let x = 0; x < L; x++) {
    if (li[x] === 1) { oP[x] = 1; continue; }
    if (li[x] === 2) { oP[x] = 0; continue; }
    let pe = 0;
    for (let j = 0; j <= k; j++) pe += fw[j * W1 + x] * bw[j * W2 + x + 1];
    oP[x] = 1 - (1 - prr[x]) * pe / T;
  }
  return true;
}
function ph(id) { if (!iq[id]) { iq[id] = 1; qq[qt++ & 255] = id; } }
function cq() { for (let i = qh; i < qt; i++) iq[qq[i & 255]] = 0; qh = qt = 0; }
function pg(g, unk) {
  while (qh < qt) {
    if (work > 6e4) { over = true; cq(); return [3, unk]; }
    const id = qq[qh++ & 255];
    iq[id] = 0;
    const d = id >= 128, i = d ? id - 128 : id, B = d ? cb : rb, CL = d ? C : R, LN = d ? H : W;
    for (let k = 0; k < LN; k++) B[k] = g[d ? k * W + i : i * W + k];
    if (!sl(B.subarray(0, LN), CL[i])) { cq(); return [2, unk]; }
    for (let k = 0; k < LN; k++) {
      const cl = d ? k * W + i : i * W + k;
      if (ou[k] !== B[k]) { if (B[k] === 0) unk--; g[cl] = ou[k]; ph(d ? k : 128 + k); }
    }
    if (work > 6e4) { over = true; cq(); return [3, unk]; }
  }
  return [unk === 0 ? 0 : 1, unk];
}
function bp(g, Rr) {
  const N = W * H;
  for (let t = 0; t < Rr; t++) {
    let md = 0;
    for (let d = 0; d < 2; d++) {
      const S = d ? lr : lc, T = d ? lc : lr;
      for (let o = 0; o < (d ? W : H); o++) {
        const B = d ? cb : rb, CL = d ? C : R, LN = d ? H : W;
        for (let k = 0; k < LN; k++) { const cl = d ? k * W + o : o * W + k; B[k] = g[cl]; pr[k] = 1 / (1 + e(-S[cl])); }
        if (!wm(B.subarray(0, LN), CL[o], pr, po)) return false;
        for (let k = 0; k < LN; k++) {
          const cl = d ? k * W + o : o * W + k;
          if (g[cl] !== 0) continue;
          const d2 = lg(po[k]) - S[cl];
          T[cl] = 0.5 * T[cl] + 0.5 * (d2 > 14 ? 14 : d2 < -14 ? -14 : d2);
        }
      }
    }
    for (let i = 0; i < N; i++) {
      if (g[i] !== 0) { be[i] = g[i] === 1 ? 1 : 0; continue; }
      const b = 1 / (1 + e(-(lr[i] + lc[i]))), dd = Math.abs(b - be[i]);
      if (dd > md) md = dd;
      be[i] = b;
    }
    if (md < 1e-3) break;
    if (work > 6e4) break;
  }
  return true;
}
function pk(g) {
  let cl = -1, ct = -1;
  for (let i = 0; i < g.length; i++) {
    if (g[i] !== 0) continue;
    const q = Math.abs(be[i] - 0.5);
    if (q > ct) { ct = q; cl = i; }
  }
  return cl;
}
function df(g0, u0) {
  const st = [[g0, u0, -1, 0, null]];
  while (st.length > 0) {
    if (over) return null;
    const fr = st[st.length - 1];
    if (fr[1] === 0) return fr[0];
    if (fr[2] < 0) {
      fr[2] = pk(fr[0]);
      if (fr[2] < 0) { st.pop(); continue; }
      fr[4] = be[fr[2]] >= 0.5 ? [1, 2] : [2, 1];
    }
    if (fr[3] >= 2) { st.pop(); continue; }
    const v = fr[4][fr[3]++];
    const y = (fr[2] / W) | 0, x = fr[2] % W;
    const g = fr[0].slice();
    g[fr[2]] = v;
    ph(y); ph(128 + x);
    const [s2, u2] = pg(g, fr[1] - 1);
    if (s2 === 0) return g;
    if (s2 === 1) st.push([g, u2, -1, 0, null]);
    if (over) return null;
  }
  return null;
}
function sv() {
  const g = new Int8Array(W * H);
  work = 0; over = false; lr.fill(0); lc.fill(0); be.fill(0.5);
  let unk = W * H;
  for (let y = 0; y < H; y++) ph(y);
  for (let x = 0; x < W; x++) ph(128 + x);
  const [s0, u2] = pg(g, unk);
  if (s0 === 0) return g;
  if (s0 !== 1) return g;
  bp(g, 150);
  const rr = df(g, u2);
  if (rr) return rr;
  return g;
}
for (const id of fs.readdirSync(I).sort()) {
  ps(fs.readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
  const g = sv();
  const rows = [];
  for (let y = 0; y < H; y++) {
    let s = '';
    for (let x = 0; x < W; x++) s += g[y * W + x] === 1 ? '#' : '.';
    rows.push(s);
  }
  fs.mkdirSync(join(O, id), { recursive: true });
  fs.writeFileSync(join(O, id, 'solution.txt'), rows.join('\n') + '\n');
}
