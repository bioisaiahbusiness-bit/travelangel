import { useMemo, useState } from "react";
import { useApp } from "../context.js";
import { DAY, fmt, parse, time12 } from "../logic.js";
import { addBlock, toMin, toHHMM } from "../schedule.js";
import { Art } from "../components/ui.jsx";

const isoDay = (t) => new Date(t).toISOString().slice(0, 10);
const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

/** Locked blocks made from the booked flights of the active trip. */
function flightBlocks(trip) {
  if (!trip) return [];
  const legs = [["out", trip.out, "Flight there"], ["ret", trip.ret, "Flight home"]].filter(([, leg]) => leg);
  return legs.map(([key, leg, label]) => {
    const name = [leg.airline, leg.number].filter(Boolean).join(" ");
    const title = `${label}${name ? ` · ${name}` : ""} (${leg.from.code} → ${leg.to.code})`;
    if (!leg.departTime) {
      return { id: `flight-${key}`, day: leg.date, title, start: "00:00", end: "00:01", locked: true, auto: true, timeless: true, note: "Add the departure time in Prep to place it in your day." };
    }
    const overnight = leg.arriveTime && toMin(leg.arriveTime) <= toMin(leg.departTime);
    const end = !leg.arriveTime ? toHHMM(Math.min(toMin(leg.departTime) + 120, 24 * 60 - 1)) : overnight ? "23:59" : leg.arriveTime;
    return {
      id: `flight-${key}`, day: leg.date, title, start: leg.departTime, end, locked: true, auto: true,
      note: overnight ? `Arrives the next day at ${time12(leg.arriveTime)}.` : !leg.arriveTime ? "Arrival time not set." : "",
    };
  });
}

export default function MyDays() {
  const { s, d, set } = useApp();
  const blocks = s.blocks || [];
  const autos = useMemo(() => flightBlocks(d.trip), [d.trip]);

  // Every day of the trip, plus any other day that has your blocks on it.
  const days = useMemo(() => {
    const out = [];
    for (let t = d.range.start; t <= d.range.end; t += DAY) out.push(isoDay(t));
    blocks.concat(autos).forEach((b) => { if (!out.includes(b.day)) out.push(b.day); });
    return out.sort();
  }, [d.range.start, d.range.end, blocks, autos]);

  const [day, setDay] = useState(null);
  const current = days.includes(day) ? day : days[0];
  const dayBlocks = blocks.filter((b) => b.day === current).concat(autos.filter((b) => b.day === current))
    .sort((a, b) => (a.timeless ? -1 : b.timeless ? 1 : toMin(a.start) - toMin(b.start)));
  const tripDayNum = Math.round((parse(current) - d.range.start) / DAY) + 1;
  const dayLabel = (iso) => {
    const n = Math.round((parse(iso) - d.range.start) / DAY) + 1;
    return n >= 1 && n <= d.TD ? `Day ${n}` : "Other day";
  };

  // The add form.
  const [title, setTitle] = useState("");
  const [locked, setLocked] = useState(false);
  const [start, setStart] = useState("18:00");
  const [end, setEnd] = useState("20:00");
  const [note, setNote] = useState("");
  const [result, setResult] = useState(null);

  const tryAdd = (startAt = start, endAt = end) => {
    if (!title.trim()) return setResult({ kind: "error", text: "Give the block a name, like \"Concert in the park\"." });
    const block = { id: "b" + Date.now(), day: current, title: title.trim().slice(0, 80), start: startAt, end: endAt, locked, note: note.trim().slice(0, 300) };
    const r = addBlock(dayBlocks, block);
    if (!r.ok && r.error) return setResult({ kind: "error", text: r.error });
    if (!r.ok) {
      const dur = toMin(endAt) - toMin(startAt);
      return setResult({ kind: "clash", clash: r.clash, suggestion: r.suggestion, dur });
    }
    // Save: replace this day's own blocks with the updated ones (auto flight blocks aren't stored).
    const mine = r.blocks.filter((b) => !b.auto);
    set((prev) => ({ blocks: (prev.blocks || []).filter((b) => b.day !== current).concat(mine) }));
    const movedText = r.moved.length ? ` Moved to make room: ${r.moved.map((m) => `${m.title} now ${time12(m.to)}`).join(", ")}.` : "";
    const overText = r.overflow.length ? ` ${r.overflow.map((o) => o.title).join(", ")} no longer fit${r.overflow.length === 1 ? "s" : ""} before midnight, so you may want to move it to another day.` : "";
    setResult({ kind: "ok", text: `Added "${block.title}".${movedText}${overText}` });
    setTitle(""); setNote("");
  };

  const remove = (b) => {
    if (b.locked && !window.confirm(`Remove the locked block "${b.title}"?`)) return;
    set((prev) => ({ blocks: (prev.blocks || []).filter((x) => x.id !== b.id) }));
  };

  const eventsUrl = "https://www.google.com/search?q=" + encodeURIComponent(
    `events in ${d.dest.name.replace(/\s*\([A-Z]{3}\)$/, "")} ${fmt(d.range.start).slice(5)} to ${fmt(d.range.end).slice(5)} ${new Date(d.range.start).getUTCFullYear()}`
  );

  return (
    <>
      <div className="row" style={{ gap: 10 }}>
        <div className="col" style={{ flex: 1, gap: 4 }}>
          <h1 className="h1">My days</h1>
          <p className="muted" style={{ fontSize: 14 }}>Your own plan for each day. Locked blocks stay put. Flexible ones move to make room.</p>
        </div>
        <Art src="/art/seal-checklist.webp" alt="" w={64} h={88} bob />
      </div>

      <div role="group" aria-label="Choose a day" className="row" style={{ gap: 8, overflowX: "auto", paddingBottom: 4, scrollbarWidth: "none" }}>
        {days.map((iso) => (
          <button key={iso} className="chip" aria-pressed={iso === current ? "true" : "false"} onClick={() => { setDay(iso); setResult(null); }}
            style={{ flexShrink: 0, display: "flex", flexDirection: "column", justifyContent: "center", lineHeight: 1.2, padding: "4px 10px", minHeight: 52 }}>
            <span style={{ fontSize: 12 }}>{dayLabel(iso)}</span>
            <span style={{ fontSize: 13 }}>{fmt(parse(iso))}</span>
          </button>
        ))}
      </div>

      <section className="card col" style={{ gap: 4 }}>
        <h2 className="h2">{tripDayNum >= 1 && tripDayNum <= d.TD ? `Day ${tripDayNum} · ` : ""}{fmt(parse(current))}</h2>
        {dayBlocks.length === 0 && <p className="muted">Nothing planned yet. Add a block below.</p>}
        {dayBlocks.map((b) => (
          <div key={b.id} className="row" style={{ gap: 10, padding: "10px 0", borderTop: "1px solid var(--line)", alignItems: "flex-start" }}>
            <span style={{ width: 74, flexShrink: 0, fontSize: 13, fontWeight: 800, color: "var(--muted)" }}>
              {b.timeless ? "Time not set" : <>{time12(b.start)}<br />{b.end === "23:59" && b.auto ? "" : `– ${time12(b.end)}`}</>}
            </span>
            <span className="col" style={{ flex: 1, gap: 3 }}>
              <span style={{ fontSize: 14, fontWeight: 800 }}>{b.title}</span>
              <span className="row" style={{ gap: 4, fontSize: 12, fontWeight: 700, color: b.locked ? "var(--navy)" : "var(--muted)" }}>
                {b.locked ? <><LockIcon /> Locked{b.auto ? " · from your booked flight" : ""}</> : "Flexible"}
              </span>
              {b.note && <span className="small">{b.note}</span>}
            </span>
            {!b.auto && (
              <button onClick={() => remove(b)} aria-label={`Remove ${b.title}`}
                style={{ width: 44, height: 44, border: "none", background: "transparent", fontSize: 20, flexShrink: 0 }}>×</button>
            )}
          </div>
        ))}
      </section>

      <section className="card col" style={{ gap: 10 }}>
        <h2 className="h2">Add a block</h2>
        <div className="col" style={{ gap: 4 }}>
          <label htmlFor="blk-title" style={{ fontSize: 14, fontWeight: 800 }}>What is it?</label>
          <input id="blk-title" className="text-input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="e.g. Concert in the park" />
        </div>
        <div role="group" aria-label="Can it move?" className="seg">
          <button aria-pressed={!locked ? "true" : "false"} onClick={() => setLocked(false)}>Flexible</button>
          <button aria-pressed={locked ? "true" : "false"} onClick={() => setLocked(true)}>Locked</button>
        </div>
        <span className="small">{locked ? "Locked: tickets, trains, reservations. It never moves." : "Flexible: plans that can shift if something else comes up."}</span>
        <div className="grid2" style={{ gap: 10 }}>
          <div className="col" style={{ gap: 4 }}>
            <label htmlFor="blk-start" style={{ fontSize: 14, fontWeight: 800 }}>Starts</label>
            <input id="blk-start" type="time" className="text-input" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="col" style={{ gap: 4 }}>
            <label htmlFor="blk-end" style={{ fontSize: 14, fontWeight: 800 }}>Ends</label>
            <input id="blk-end" type="time" className="text-input" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>
        <div className="col" style={{ gap: 4 }}>
          <label htmlFor="blk-note" style={{ fontSize: 14, fontWeight: 800 }}>Notes (optional)</label>
          <textarea id="blk-note" className="text-input" rows={3} style={{ padding: "10px 14px", resize: "vertical" }} value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Who told you, address, tickets…" />
        </div>
        <button className="btn btn-primary" onClick={() => tryAdd()}>Add to {fmt(parse(current))}</button>

        {result?.kind === "ok" && <div role="status" className="note-sky" style={{ fontSize: 13, lineHeight: 1.45 }}>{result.text}</div>}
        {result?.kind === "error" && <div role="alert" className="soft" style={{ fontSize: 13, borderRadius: 14 }}>{result.text}</div>}
        {result?.kind === "clash" && (
          <div role="alert" className="soft col" style={{ gap: 8, borderRadius: 14 }}>
            <span style={{ fontSize: 13, lineHeight: 1.45 }}>
              That overlaps <strong>{result.clash.title}</strong> ({time12(result.clash.start)} – {time12(result.clash.end)}), which is locked and won't move.
              {result.suggestion ? ` How about ${time12(result.suggestion)} instead?` : " There's no free time left after it today. Try an earlier time or another day."}
            </span>
            {result.suggestion && (
              <button className="btn btn-sm btn-primary" onClick={() => {
                const s2 = result.suggestion, e2 = toHHMM(Math.min(toMin(s2) + result.dur, 24 * 60 - 1));
                setStart(s2); setEnd(e2); tryAdd(s2, e2);
              }}>Use {time12(result.suggestion)}</button>
            )}
          </div>
        )}
      </section>

      <section className="soft col" style={{ gap: 8, borderRadius: 20 }}>
        <span className="label">Looking for something to do?</span>
        <span style={{ fontSize: 13, lineHeight: 1.4 }}>Search the web for events in {d.dest.name.split(",")[0]} during your trip, then add anything you like as a block.</span>
        <a className="btn btn-sm btn-primary row" style={{ justifyContent: "center", textDecoration: "none" }} href={eventsUrl} target="_blank" rel="noopener noreferrer">
          Find events (opens your browser)
        </a>
      </section>
    </>
  );
}
