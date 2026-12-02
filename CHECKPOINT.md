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

## Steps
- [x] Read SKILL.md, CONSTITUTION.md, METODE-KERJA-SATU-TUGAS-SAMPAI-TUNTAS.md, BUILDER-RESUME-PROTOCOL.md, brief.
- [x] Requirements + leaderboard live fetched (nonogram-req-live.json, nonogram-lb-live.json).
- [x] Kit downloaded + extracted: ~/workspace/makefun/kits/nonogram-solver-01-run-20261202-kit/nonogram-solver-01-run-20261202-kit/
- [x] RULES.txt read partially (~line 179 of 347). Security notice call_01a236a6e75d70e69cd7c55e66be1104 authorized by Noe (28 Nov "lanjutkan tanpa menunggu", per-notice). Do NOT re-read from start; continue in small chunks (offset + limit ~60 lines).
- [x] Project folder created: ~/workspace/makefun/nonogram-solver-01-run-20261202/
- [x] CHECKPOINT.md written (this file).
- [x] RULES.txt read to end (lines 180–347, small chunks; no new notice).
- [x] Kit init run FIRST before any code: anchor b04de6bd575fa9a36ee93b7127743fe23406f0fd round 34469991 (2 commits: anchor + LICENSE MIT).
- [x] Top 5 leaderboard studied (live JSON): all 5 perfect 1.000.000, sizes 1330/1674/2443/4116/4634 B; ALL source_withheld, repo_url empty = repos UNAVAILABLE. Titles: BP-guided search, exact-DP + loopy BP, line-propagation + probing. 26 perfect total; rank 26 = 1.000.000 @ 78.475 B; rank 27 = 900.000; rank 50 = 600.000.
- [x] Plan + critique (Session A/B) — see CHECKPOINT notes below.
- [ ] Materials checked, 2 independent sources.
- [ ] Code written (own code, Node 22, node /bot/main.ts, JS/TS only; 10 puzzles in 1 run max 60s, deterministic, repo max 1 MiB).
- [ ] Tests: RULES.txt 100% + edge cases + security audit, before commit.
- [ ] Bundle dry-run; check 0 failures.
- [ ] Commit (+ push per verified step).
- [ ] Final report: local validation score vs baseline + live pay-zone threshold (rank 50 = 600.000); validated-ready or TAHAN. NO submit.
