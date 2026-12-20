import { useApp } from "../context.js";
import { DAY, customDestination, fmt, money } from "../logic.js";
import { Art, Chip, MiniStepper, Stepper } from "../components/ui.jsx";
import FlightSearch from "../components/FlightSearch.jsx";
import AirportSearch from "../components/AirportSearch.jsx";

const CLEAR_CAL = { calA: null, calB: null, view: null };

export default function Plan() {
  const { s, ui, d, set, setUi } = useApp();

  const pickDay = (t) => {
    if (ui.calA != null && ui.calB == null && t >= ui.calA && (t - ui.calA) / DAY < 21) {
      setUi({ calB: t });
      set({ range: { start: ui.calA, end: t } });
    } else {
      setUi({ calA: t, calB: null });
    }
  };

  return (
    <>
      <div className="row" style={{ gap: 8 }}>
        <div className="col" style={{ flex: 1, gap: 4 }}>
          <h1 className="h1">Plan a trip</h1>
          <p className="muted" style={{ fontSize: 14 }}>Choose your days off, and we'll show places that fit your budget.</p>
        </div>
        <Art src="/art/seal-binoculars.webp" alt="Explorer seal looking through binoculars" w={80} h={112} bob />
      </div>

      {d.trip && (
        <section className="note-sky col" style={{ gap: 8 }}>
          <span style={{ fontSize: 14, lineHeight: 1.4 }}>
            <strong>You're using your booked flight to {d.trip.out.to.city}.</strong> Your trip companion, prep and alerts follow it, so choosing dates or places here won't change them.
          </span>
          <button className="btn btn-sm btn-outline" style={{ background: "var(--card)" }} onClick={() => set({ activeTripId: null })}>Plan a different trip instead</button>
        </section>
      )}
      <div role="group" aria-label="How to choose dates" className="seg">
        <button aria-pressed={s.planMode === "pick" ? "true" : "false"} onClick={() => set({ planMode: "pick" })}>Pick my days</button>
        <button aria-pressed={s.planMode === "find" ? "true" : "false"} onClick={() => set({ planMode: "find" })}>Find days for me</button>
      </div>

      {s.planMode === "pick" ? (
        <>
          <section className="card col" style={{ padding: 12, gap: 8 }}>
            <div className="row between">
              <button className="icon-btn" style={{ background: "var(--cream)", borderRadius: 12 }} aria-label="Previous month" onClick={() => setUi({ view: Math.max(-1, d.view - 1) })}>‹</button>
              <h2 className="h2">{d.monthLabel}</h2>
              <button className="icon-btn" style={{ background: "var(--cream)", borderRadius: 12 }} aria-label="Next month" onClick={() => setUi({ view: Math.min(11, d.view + 1) })}>›</button>
            </div>
            <div className="cal" aria-hidden="true">
              {["S", "M", "T", "W", "T", "F", "S"].map((x, i) => <span key={i} className="cal-head">{x}</span>)}
            </div>
            <div className="cal">
              {d.cal.map((c, i) => c === null ? <span key={"b" + i} /> : (
                <button key={c.t} className={"cal-day" + (c.isEnd ? " end" : c.inR ? " in" : "")} disabled={c.past}
                  aria-label={c.aria} aria-pressed={c.isEnd || c.inR ? "true" : "false"} onClick={() => pickDay(c.t)}>
                  <span>{c.num}</span>
                  <span className={"dot" + (c.hol ? " hol" : "")} />
                </button>
              ))}
            </div>
            <div className="row small" style={{ gap: 6 }}>
              <span className="dot hol" style={{ width: 8, height: 8 }} />
              <span>Holiday · tap your first day off, then your last</span>
            </div>
          </section>
          <section className="note-sky col" style={{ gap: 2 }}>
            <span className="label">{d.rangeLabel}</span>
            <span style={{ fontSize: 13, lineHeight: 1.4 }}>{d.rangeSub}</span>
          </section>
        </>
      ) : (
        <>
          <section className="card col" style={{ padding: 16, gap: 14 }}>
            <div className="row between">
              <span className="label">PTO days left</span>
              <MiniStepper onDown={() => set({ pto: Math.max(0, s.pto - 1) })} onUp={() => set({ pto: Math.min(40, s.pto + 1) })} downLabel="Fewer PTO days" upLabel="More PTO days">
                <span className="big" style={{ minWidth: 30, textAlign: "center" }}>{s.pto}</span>
              </MiniStepper>
            </div>
            <div className="col" style={{ gap: 8 }}>
              <span className="label">Trip length</span>
              <div className="grid4" style={{ gap: 8 }}>
                {[5, 7, 9, 11].map((n) => (
                  <Chip key={n} on={n === s.len} onClick={() => { set({ len: n, range: null }); setUi(CLEAR_CAL); }}>{n} days</Chip>
                ))}
              </div>
            </div>
          </section>
          <h2 className="h2" style={{ marginTop: 4 }}>Best windows</h2>
          {d.wins.map((w) => {
            const on = w.start === d.range.start && w.end === d.range.end;
            return (
              <button key={w.key} className="select-card" aria-pressed={on ? "true" : "false"} style={{ padding: "14px 16px" }}
                onClick={() => { set({ range: { start: w.start, end: w.end } }); setUi(CLEAR_CAL); }}>
                <div className="row between" style={{ alignItems: "flex-start", gap: 8, width: "100%" }}>
                  <div className="col" style={{ gap: 2 }}>
                    <span style={{ fontWeight: 800, fontSize: 16 }}>{fmt(w.start)} – {fmt(w.end)}</span>
                    <span className="muted">Around {w.hol}</span>
                  </div>
                  <span className="badge-gold" style={{ fontWeight: 800, whiteSpace: "nowrap" }}>{(d.L / Math.max(w.pto, 1)).toFixed(1)}× value</span>
                </div>
                <span className="body"><strong>{d.L} days off</strong> for {w.pto} PTO day{w.pto === 1 ? "" : "s"}</span>
              </button>
            );
          })}
          {d.wins.length === 0 && (
            <div className="card col" style={{ borderRadius: 20, padding: 18, alignItems: "center", textAlign: "center", gap: 8 }}>
              <Art src="/art/plane-small.webp" w={140} h={94} />
              <span className="body">Not enough PTO for a {s.len}-day trip around a holiday. Try a shorter trip or add days.</span>
            </div>
          )}
        </>
      )}

      <Stepper eyebrow title="Trip budget" value={money(s.budget)}
        onDown={() => set({ budget: Math.max(100, s.budget - 100) })} onUp={() => set({ budget: s.budget + 100 })}
        downLabel="Lower budget by 100 dollars" upLabel="Raise budget by 100 dollars" />

      <div className="col" style={{ gap: 2 }}>
        <h2 className="h2">Places that fit</h2>
        <span className="muted">{d.TD} days · {d.fitCount} of {d.tabCount} {s.placesTab} places fit {money(s.budget)}</span>
      </div>
      <div role="group" aria-label="Where to look" className="seg">
        <button aria-pressed={s.placesTab === "domestic" ? "true" : "false"} onClick={() => set({ placesTab: "domestic" })}>Domestic</button>
        <button aria-pressed={s.placesTab === "international" ? "true" : "false"} onClick={() => set({ placesTab: "international" })}>International</button>
      </div>
      <AirportSearch label="Or search any destination" placeholder="City or airport, like Rome or FCO" exclude={s.airport}
        onPick={(a) => {
          const cd = customDestination(a);
          set({ customDest: cd, dest: "custom", placesTab: cd.region });
        }} />
      {d.places.map((pl) => (
        <button key={pl.id} className="select-card" aria-pressed={pl.selected ? "true" : "false"} onClick={() => set({ dest: pl.id })}>
          <div className="row between" style={{ alignItems: "flex-start", gap: 8, width: "100%" }}>
            <div className="col" style={{ gap: 2 }}>
              <span style={{ fontWeight: 800, fontSize: 16 }}>{pl.name}{pl.custom ? " · your search" : ""}</span>
              <span className="muted">{pl.doc}</span>
            </div>
            <div className="col" style={{ alignItems: "flex-end", gap: 4 }}>
              <span style={{ fontWeight: 800, fontSize: 16, whiteSpace: "nowrap" }}>{pl.total}</span>
              <span className="pill" style={{ background: pl.fits ? "var(--sky)" : "var(--peach)", padding: "3px 8px" }}>{pl.badge}</span>
            </div>
          </div>
          <span className="small">{pl.breakdown}</span>
          {pl.note && <span style={{ fontSize: 12, fontWeight: 700, color: "#7A3A1E" }}>{pl.note}</span>}
        </button>
      ))}
      {d.waiting && <p className="body">Pick your last day off to see places.</p>}
      {!d.waiting && !d.trip && <FlightSearch />}
      <p className="small">Costs are sample estimates (flights, hotel, food and local travel). Live prices would come from travel APIs later. If you book through a link, we may earn a commission. It never changes the order.</p>
    </>
  );
}
