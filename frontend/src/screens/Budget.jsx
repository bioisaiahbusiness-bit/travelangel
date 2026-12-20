import { useApp } from "../context.js";
import { STATUS_PILL, money, nextStatus } from "../logic.js";
import { Art, MiniStepper } from "../components/ui.jsx";

const QUICK = [["Food", 25], ["Transit", 12], ["Activity", 40]];

export default function Budget() {
  const { s, d, set } = useApp();
  const over = d.rem < 0;

  const cycle = (id) => set((prev) => ({ items: prev.items.map((x) => (x.id === id ? { ...x, st: nextStatus(x.st) } : x)) }));
  const addQuick = (label, amt) => set((prev) => ({ items: prev.items.concat([{ id: "q" + Date.now(), name: `${label} (today)`, amt, st: "actual" }]) }));
  const travelerStepper = { onDown: () => set({ travelers: Math.max(1, s.travelers - 1) }), onUp: () => set({ travelers: Math.min(6, s.travelers + 1) }), downLabel: "Fewer travelers", upLabel: "More travelers" };

  return (
    <>
      <div className="col" style={{ gap: 4 }}>
        <h1 className="h1">Trip budget</h1>
        <p className="muted" style={{ fontSize: 14 }}>{d.dest.name} · {d.curDates}</p>
      </div>

      <div role="group" aria-label="Budget mode" className="seg">
        <button aria-pressed={s.mode === "open" ? "true" : "false"} onClick={() => set({ mode: "open" })}>Open budget</button>
        <button aria-pressed={s.mode === "set" ? "true" : "false"} onClick={() => set({ mode: "set" })}>Set budget</button>
      </div>

      <section className="card col" style={{ borderRadius: 24, padding: 18, gap: 12 }}>
        {s.mode === "set" ? (
          <>
            <div className="row between" style={{ gap: 8 }}>
              <div className="col" style={{ gap: 2 }}>
                <span className="display" style={{ fontSize: 32, color: over ? "var(--danger)" : "var(--navy)" }}>{over ? money(-d.rem) + " over" : money(d.rem) + " left"}</span>
                <span className="muted" style={{ fontSize: 14 }}>
                  {d.sum.planned > d.rem ? `Planned costs would put you ${money(d.sum.planned - Math.max(d.rem, 0))} over` : "Room for everything planned"}
                </span>
              </div>
              {over
                ? <Art src="/art/seal-caution.webp" alt="Pilot seal holding a caution sign" w={76} h={88} />
                : <Art src="/art/seal-calculator.webp" alt="Pilot seal checking a calculator" w={84} h={104} bob />}
            </div>
            <div className="bar" style={{ height: 14 }}>
              <div style={{ width: d.barCommitted, background: "var(--navy)" }} />
              <div style={{ width: d.barPlanned, background: "var(--sky)" }} />
            </div>
            <div className="row between">
              <span style={{ fontSize: 14, fontWeight: 700 }}>Budget {money(s.budget)}</span>
              <MiniStepper onDown={() => set({ budget: Math.max(100, s.budget - 100) })} onUp={() => set({ budget: s.budget + 100 })}
                downLabel="Lower budget by 100 dollars" upLabel="Raise budget by 100 dollars" />
            </div>
          </>
        ) : (
          <div className="col" style={{ gap: 2 }}>
            <span className="eyebrow">Committed so far</span>
            <span className="display" style={{ fontSize: 32 }}>{money(d.committed)}</span>
            <span className="muted" style={{ fontSize: 14 }}>No limit set · {money(d.sum.planned)} more planned</span>
          </div>
        )}
        <div className="grid3">
          {[["Planned", d.sum.planned, "var(--tan)"], ["Booked", d.sum.booked, "var(--sky)"], ["Spent", d.sum.actual, "var(--peach)"]].map(([label, n, bg]) => (
            <div key={label} className="col" style={{ background: bg, borderRadius: 14, padding: 10, gap: 2 }}>
              <span style={{ fontSize: 12, fontWeight: 700 }}>{label}</span>
              <span style={{ fontWeight: 800, fontSize: 15 }}>{money(n)}</span>
            </div>
          ))}
        </div>
        <div className="row between" style={{ borderTop: "2px dashed var(--tan)", paddingTop: 10 }}>
          <div className="col" style={{ gap: 2 }}>
            <span style={{ fontSize: 14, fontWeight: 800 }}>{s.travelers === 1 ? "Not split (just you)" : `Split ${s.travelers} ways`}</span>
            <span className="muted">Your share of all costs: <strong style={{ color: "var(--navy)" }}>{money(d.share)}</strong></span>
          </div>
          <MiniStepper {...travelerStepper} />
        </div>
      </section>

      <div className="row between" style={{ alignItems: "baseline" }}>
        <h2 className="h2">Expenses</h2>
        <span className="small">Tap to move along</span>
      </div>
      <div className="list">
        {d.items.map((it) => {
          const [bg, label] = STATUS_PILL[it.st];
          return (
            <button key={it.id} className="list-row" style={{ justifyContent: "space-between", gap: 10 }} onClick={() => cycle(it.id)}
              aria-label={`${it.label}, ${label}, ${money(it.amount)}. Tap to change status.`}>
              <span style={{ fontSize: 14, fontWeight: 700, flex: 1 }}>{it.label}</span>
              <span className="pill" style={{ background: bg }}>{label}</span>
              <span style={{ fontSize: 14, fontWeight: 800, minWidth: 56, textAlign: "right" }}>{money(it.amount)}</span>
            </button>
          );
        })}
      </div>
      <div className="col" style={{ gap: 8 }}>
        <span style={{ fontWeight: 800, fontSize: 14 }}>Log a purchase</span>
        <div className="grid3">
          {QUICK.map(([label, amt]) => (
            <button key={label} className="btn btn-sm btn-dashed" style={{ fontSize: 13, padding: 0 }} onClick={() => addQuick(label, amt)}>+ {label} ${amt}</button>
          ))}
        </div>
      </div>
    </>
  );
}
