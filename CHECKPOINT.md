# CHECKPOINT — nonogram-solver-01-run-20261202

Build the best nonogram solver. Entry: make.fun, account @noble-harbor-30.
Repo: GitHub public, account obhieng, created after competition opened.
Competition: entries_close 2026-12-04T12:00Z, result_due 2026-12-25T12:10Z.
Escrow funded 150.000.000 base units. Entry fee null (free).
Payout top 50: 1st $30, 2nd $18, 3rd $12, 4th $9, 5th $6, 6–8 $4, 9–11 $3, 12–26 $2, 27–50 $1.
Leaderboard live: 109 entries, 26 already PERFECT 1.000.000; smallest 1.330 byte (rank 1); rank 50 = 600.000.
Target: perfect score AND minimal repo size (tie-break size_bytes).

## Plan (Session A)
Solver: exact line DP (forward/backward placement feasibility, intersect all
placements) to fixed point on rows+cols, then probing (try each unknown cell
both ways; contradiction rules out a value), then DFS branching on the
most-constrained line's first unknown cell. Deterministic order, NO wall
clock (executed twice, outputs must match byte-for-byte; budget by work
count, not time). Unsolved puzzle -> partial grid with unknowns as '.' (valid
format, 0 pts for that instance, others unaffected).
Size: grader counts every file's bytes + path bytes, EXCEPT a file byte-for-byte
the kit's starter file at its path counts 0. So: LICENSE -> replace with exact
starter/LICENSE text (counts 0); main.ts golfed hard (target <= ~1000 B for
rank-1 contention at <1330 total incl. .makefun/freshness.json 286+21=307 B);
CHECKPOINT.md must leave the repo before the final commit (move to goal
hidden_files). Repo = LICENSE + main.ts + .makefun/freshness.json only.
## Critique (Session B)
Risks: (1) DFS blowup on 70x70 — mitigated by probing + most-constrained
branching; practice set (10 puzzles, incl. 4x 60-70) is the test. (2) Golfing
breaking correctness — golf only AFTER 1.000.000 validated, re-validate after
every golf step. (3) Baseline line-guess 1.0.0 must be beaten strictly for a
reward — full search beats its <=100 shallow guesses. (4) Determinism: no
Date/random/env; iteration order fixed (readdir sorted, rows then cols).
## 2-source check
(1) Primary: RULES.txt + competition.yaml + scorer/checker in kit.
(2) Cross-check: leaderboard live JSON (sizes/scores) + generator tiers
(practice manifest: sizes 22x17 .. 65x69, matches TIERS).

## Status 2 Des ~21:00 WIB (percobaan ke-4) — PERFECT 1.000.000
- Root cause semua kegagalan sebelumnya: `parse()` di main.ts rewrite
  menulis `cols: L.slice(1, 1+H+W)` — kolom berisi clue BARIS (127 entri,
  bukan 60). Puzzle yang dipecahkan solver adalah puzzle lain yang
  (hampir) tak punya solusi: BP ~54%, DFS exhausted, kontradiksi saat
  ikuti planted truth. Ditemukan lewat diff parse vs kit + ground truth
  planted grid (seed practice di-derive dari instance.yaml, diverifikasi
  10/10). Perbaikan: `L.slice(1+H, 1+H+W)`.
- Perbaikan lain di rewrite ini: propagasi worklist inkremental (bukan
  sweep penuh per node DFS), DFS iteratif (rekursi jebol stack di depth
  ~4000), circular buffer worklist (overflow diam-diam di typed array),
  solveLine verifikasi line penuh (tanpa skip hasU — sel terakhir yang
  di-branch tidak pernah dicek), BP 30 ronde (12 ronde = 91% akurat,
  30 ronde = 97-99%, confident hampir tak pernah salah).
- Skor resmi kit: 1.000.000/1.000.000, passed=1, 10/10 instance, wall
  6,5 dtk, deterministik (2 run byte-identik). Commit 9443f65.
- Leaderboard live 2 Des ~21:00 WIB: 3.954 entri, 544 PERFECT; rank 1 =
  1.020 byte, rank 50 = 4.327 byte (zona bayar sepenuhnya perfect).
  Ukuran kita kini: main.ts 13.919 + path 7 + freshness 286+23 =
  ~14.235 byte → rank ~176 (di luar zona bayar, $0). LICENSE sudah
  diganti teks starter persis (counts 0).
- TUGAS BERIKUTNYA: golf ukuran repo (target main.ts ≤ ~4.000 byte
  untuk rank ~50/$1; ≤ ~2.900 untuk rank ~26/$2; ≤ ~1.900 rank ~10/$3;
  ≤ ~1.300 rank ~3/$9-12), re-validasi SETIAP tahap (skor practice
  1.000.000 + deterministik + fresh-set). JANGAN submit tanpa tap Noe.

## Status 2 Des ~22:00 WIB (percobaan ke-5) — v2: BP-150 + cap 60k
- DIAGNOSIS fresh-set 9/10 (percobaan ke-4): i007 fresh1/fresh2 gagal
  BUKAN karena solver lemah semata — BP 30 ronde TIDAK konvergen
  (finalMaxD 0,285; argmax langgar 34/67 baris). BP 100 ronde:
  maxD 0,0027, argmax 16/67, i007 fresh1 SOLVED 5,2 dtk (skor 1M).
- Bukti akar: planted grid di-derive ulang dari seed kit (rng
  streamFor + generate loop, cluesMatch=true). BP top-1000 akurat
  99,7-100% — tapi 1-3 sel confident-wrong (bel ~1e-9, truth lawan)
  di depth ~208 meracuni DFS; kontradiksi baru muncul depth ~376;
  backtracking kronologis harus menghabiskan subtree di bawahnya
  (thrash: 34k backtrack, depth mentok ~850). Kit search (probe=0/1)
  juga gagal fresh1 i007 di budget 2M — instance ini genuinely hard.
- PERBAIKAN v2 (2 angka saja): runBP 30 -> 150 ronde (break maxD<1e-3
  tetap ada; instance mudah berhenti dini) + WORK_CAP 1.500.000 ->
  60.000 per puzzle. Cap lama = BAHAYA TIMEOUT: fresh2 jalan 212 dtk
  (> wall 60 dtk -> skor 0 di grading nyata). Cap 60k: instance yang
  bisa solve butuh <= ~20k work (teramati); yang tidak bisa, gagal
  cepat, bukan timeout.
- Skor v2 (skorer resmi kit, deterministik 2 run byte-identik):
  practice 1.000.000 (14,1 dtk), fresh1 1.000.000 (14,1 dtk),
  fresh2 900.000 — hanya i007 gagal (16,4 dtk, dulu 212 dtk),
  fresh3 1.000.000 (11,5 dtk). BP-150 menyelesaikan fresh2 i008
  yang gagal di BP-100. Commit v2 (menyusul).
- SISA: fresh2 i007 (BP tidak konvergen di ronde/damping berapa pun
  yang dites: argmax langgar 45-59/62 baris) — butuh ide algoritma
  lain (restart/decimation/backjumping); dicoba HANYA sesudah golf,
  kalau waktu tersisa. Prioritas kini: GOLF ukuran (di atas).
