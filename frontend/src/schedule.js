// Scheduling for "My days": locked blocks never move; flexible blocks shift to make room.
// Times are "HH:MM" strings in a block, and minutes since midnight inside these helpers.

export const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
export const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const DAY_END = 24 * 60;

const overlaps = (a, b) => a.s < b.e && b.s < a.e;
const span = (blk) => ({ ...blk, s: toMin(blk.start), e: toMin(blk.end) });

/** Earliest start at or after `from` where `duration` minutes avoid every obstacle. */
export function nextFreeStart(obstacles, from, duration) {
  const sorted = obstacles.map(span).sort((a, b) => a.s - b.s);
  let start = from;
  for (const o of sorted) {
    if (start + duration <= o.s) break;
    if (overlaps({ s: start, e: start + duration }, o)) start = o.e;
  }
  return start + duration <= DAY_END ? start : null;
}

/**
 * Tries to add `block` to a day's blocks.
 * - If it overlaps a locked block: { ok: false, clash, suggestion } and nothing changes.
 *   suggestion is the next free start time ("HH:MM") after the locked blocks, or null.
 * - Otherwise: { ok: true, blocks, moved, overflow }. Flexible blocks that overlapped were
 *   pushed later (keeping their length). overflow lists any pushed past midnight.
 * Blocks with no time (timeless: true) are ignored for clashes.
 */
export function addBlock(dayBlocks, block) {
  const timed = dayBlocks.filter((b) => !b.timeless);
  const locked = timed.filter((b) => b.locked);
  const nb = span(block);
  if (nb.e <= nb.s) return { ok: false, error: "The end time needs to be after the start time." };

  const clash = locked.map(span).find((l) => overlaps(l, nb));
  if (clash) {
    const s = nextFreeStart(locked, clash.e, nb.e - nb.s);
    return { ok: false, clash, suggestion: s == null ? null : toHHMM(s) };
  }

  // Place flexible blocks in time order around the fixed ones (locked + the new block).
  const fixed = locked.map(span).concat([nb]);
  const flex = timed.filter((b) => !b.locked).map(span).sort((a, b) => a.s - b.s);
  const placed = [...fixed];
  const moved = [], overflow = [];
  for (const f of flex) {
    const dur = f.e - f.s;
    let s = f.s;
    // Push later until it overlaps nothing already placed.
    for (;;) {
      const hit = placed.find((p) => overlaps({ s, e: s + dur }, p));
      if (!hit) break;
      s = hit.e;
    }
    const nf = { ...f, s, e: s + dur };
    if (s !== f.s) moved.push({ id: f.id, title: f.title, from: f.start, to: toHHMM(Math.min(s, DAY_END - 1)) });
    if (nf.e > DAY_END) overflow.push({ id: f.id, title: f.title });
    placed.push(nf);
  }

  const byId = Object.fromEntries(placed.map((p) => [p.id, p]));
  const out = dayBlocks
    .map((b) => {
      const p = byId[b.id];
      if (!p || b.locked || b.timeless) return b;
      const s = Math.min(p.s, DAY_END - 1), e = Math.min(p.e, DAY_END);
      return { ...b, start: toHHMM(s), end: toHHMM(Math.max(e, s + 1)) };
    })
    .concat([block]);
  return { ok: true, blocks: out, moved, overflow };
}
