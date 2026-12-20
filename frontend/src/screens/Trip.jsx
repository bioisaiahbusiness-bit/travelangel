import { useApp } from "../context.js";
import { fmt, parse, time12 } from "../logic.js";
import { Art, Box, Chip, MiniStepper } from "../components/ui.jsx";
import NextUp from "../components/NextUp.jsx";

const PACES = [["relaxed", "Relaxed"], ["balanced", "Balanced"], ["active", "Active"], ["custom", "Custom"]];
const GUIDE_TABS = [["depart", "Airport"], ["transfer", "Transfer"], ["hotel", "Hotel check-in"], ["ret", "Return trip"]];

export default function Trip() {
  const { s, ui, d, ref, alerts, set, setUi, flip, toast } = useApp();
  const alert = alerts[0];
  const dayPct = ((2 / d.TD) * 100).toFixed(1) + "%";
  const guidePct = ((d.stepsDone / d.steps.length) * 100).toFixed(1) + "%";
  const curIndex = d.steps.findIndex((x) => !x.done);
  const resetGuide = () => set((prev) => {
    const o = { ...prev.gdone };
    d.steps.forEach((x) => delete o[x.id]);
    return { gdone: o };
  });

  return (
    <>
      <section className="hero col" style={{ padding: 18, gap: 10 }}>
        <div className="row between" style={{ gap: 8 }}>
          <div className="col" style={{ gap: 2 }}>
            <span style={{ fontSize: 13, fontWeight: 800 }}>Day 2 of {d.TD} · times in {d.tz}</span>
            <h1 className="display" style={{ fontSize: 24 }}>{d.dest.name}</h1>
          </div>
          <Art src="/art/plane.webp" w={104} h={54} bob />
        </div>
        <div className="bar" style={{ background: "rgba(255,252,247,0.6)" }}><div style={{ width: dayPct, background: "var(--navy)", borderRadius: 999 }} /></div>
        <div className="row" style={{ background: "var(--card)", borderRadius: 14, padding: "8px 12px", gap: 10 }}>
          <Art src="/art/seal-umbrella.webp" alt="Pilot seal holding an umbrella" w={44} h={66} />
          <span style={{ fontSize: 13, lineHeight: 1.4 }}>Showers likely after 1 PM, so indoor plans moved to the afternoon.</span>
        </div>
      </section>

      {d.reminderText && (
        <div className="row" style={{ gap: 10, background: "var(--blush)", borderRadius: 16, padding: "10px 12px" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0 }}><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" /></svg>
          <span style={{ fontSize: 13, lineHeight: 1.4 }}>{d.reminderText}</span>
        </div>
      )}

      {s.simple && <NextUp />}

      {!s.simple && (
        <>
          <div className="col" style={{ gap: 8 }}>
            <span className="label">Today's pace</span>
            <div className="grid4">
              {PACES.map(([id, label]) => <Chip key={id} on={s.pace === id} onClick={() => set({ pace: id })} style={{ fontSize: 13 }}>{label}</Chip>)}
            </div>
            <span className="muted">{ref.paceDescriptions[s.pace]}</span>
            {s.pace === "custom" && (
              <div className="card row between" style={{ borderRadius: 16, padding: "8px 12px" }}>
                <span style={{ fontSize: 14, fontWeight: 700 }}>Max activities a day</span>
                <MiniStepper onDown={() => set({ customMax: Math.max(1, s.customMax - 1) })} onUp={() => set({ customMax: Math.min(5, s.customMax + 1) })} downLabel="Fewer activities" upLabel="More activities">
                  <span style={{ fontWeight: 800, fontSize: 16, minWidth: 18, textAlign: "center", alignSelf: "center" }}>{s.customMax}</span>
                </MiniStepper>
              </div>
            )}
            <button className="btn btn-sm" aria-pressed={s.low ? "true" : "false"} onClick={() => set({ low: !s.low })}
              style={{ border: "2px solid var(--peach)", background: s.low ? "var(--blush)" : "var(--card)" }}>
              {s.low ? "Low-energy day is on · tap to undo" : "Low-energy day: lighten today"}
            </button>
          </div>

          <h2 className="h2">Today</h2>
          <div className="list">
            {d.plan.map((p) => (
              <button key={p.id} className="list-row" style={{ minHeight: 54 }} aria-pressed={p.done ? "true" : "false"} onClick={() => flip("done", p.id)}>
                <Box on={p.done} />
                <span style={{ fontSize: 13, fontWeight: 800, width: 66, color: "var(--muted)" }}>{p.time}</span>
                <span className={p.done ? "strike" : undefined} style={{ fontSize: 14, fontWeight: 700, flex: 1 }}>{p.name}</span>
              </button>
            ))}
          </div>
          {s.low && d.moved > 0 && <p className="muted">{d.moved} optional {d.moved === 1 ? "activity" : "activities"} moved to Day 3.</p>}

          {!s.quiet && (
            <section className="soft row" style={{ borderRadius: 22, padding: "14px 16px", gap: 12 }}>
              <Art src="/art/seal-beach.webp" alt="Seal relaxing in a beach chair" w={76} h={74} bob />
              <div className="col" style={{ gap: 3 }}>
                <span className="label">Free hour suggestion</span>
                <span style={{ fontSize: 13, lineHeight: 1.4 }}>A shaded garden 6 min away, usually quiet in the late afternoon.</span>
              </div>
            </section>
          )}
          <section className="card row" style={{ gap: 12 }}>
            <Art src="/art/seal-taxi.webp" alt="Seal mascot hailing a taxi" w={72} h={74} />
            <div className="col" style={{ gap: 3 }}>
              <span className="label">Getting to dinner</span>
              <span style={{ fontSize: 13, lineHeight: 1.4 }}>{d.transportText}</span>
            </div>
          </section>
        </>
      )}

      <h2 className="h2">Step-by-step guides</h2>
      <div className="grid2">
        {GUIDE_TABS.map(([id, label]) => <Chip key={id} on={s.guide === id} onClick={() => set({ guide: id })} style={{ fontSize: 13 }}>{label}</Chip>)}
      </div>
      <section className="card col" style={{ gap: 10 }}>
        <div className="row" style={{ gap: 12 }}>
          <Art src={d.guideArt} w={64} h={60} />
          <div className="col" style={{ flex: 1, gap: 6 }}>
            <span style={{ fontWeight: 800, fontSize: 16 }}>{d.guideName} · {d.stepsDone} of {d.steps.length}</span>
            <div className="bar"><div style={{ width: guidePct, background: "var(--navy)", borderRadius: 999 }} /></div>
          </div>
        </div>

        {s.simple ? (
          <div className="col" style={{ background: "var(--cream)", borderRadius: 16, padding: 14, gap: 8 }}>
            {curIndex < 0 ? (
              <>
                <span style={{ fontSize: 13, fontWeight: 800, color: "var(--muted)" }}>All steps done</span>
                <span style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.3 }}>You're all set</span>
                <span className="body">Nice work. Pick another guide when you need it.</span>
                <button className="btn btn-dark" style={{ borderRadius: 14 }} onClick={resetGuide}>Start over</button>
              </>
            ) : (
              <>
                <span style={{ fontSize: 13, fontWeight: 800, color: "var(--muted)" }}>Step {curIndex + 1} of {d.steps.length}</span>
                <span style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.3 }}>{d.steps[curIndex].title}</span>
                <span className="body">{d.steps[curIndex].detail}</span>
                <button className="btn btn-dark" style={{ borderRadius: 14 }} onClick={() => flip("gdone", d.steps[curIndex].id)}>Done, next step</button>
              </>
            )}
          </div>
        ) : (
          <div className="col">
            {d.steps.map((st) => (
              <div key={st.id} className="col" style={{ borderTop: "1px solid var(--line)", padding: "6px 0", gap: 4 }}>
                <div className="row" style={{ gap: 8 }}>
                  <button role="checkbox" aria-checked={st.done ? "true" : "false"} onClick={() => flip("gdone", st.id)}
                    className="row" style={{ flex: 1, gap: 10, minHeight: 44, border: "none", background: "transparent", textAlign: "left", padding: 0 }}>
                    <Box on={st.done} />
                    <span className={st.done ? "strike" : undefined} style={{ fontSize: 14, fontWeight: 700 }}>{st.title}</span>
                  </button>
                  <button onClick={() => flip("gopen", st.id)} aria-expanded={st.open ? "true" : "false"}
                    aria-label={(st.open ? "Hide details for " : "Show details for ") + st.title}
                    style={{ width: 44, height: 44, border: "none", borderRadius: 12, background: "transparent", fontSize: 18, fontWeight: 800 }}>
                    {st.open ? "−" : "+"}
                  </button>
                </div>
                {st.open && <p style={{ margin: "0 0 4px 34px", fontSize: 13, lineHeight: 1.45, color: "#3F4966" }}>{st.detail}</p>}
              </div>
            ))}
          </div>
        )}

        {s.guide === "depart" && (
          <div className="row" style={{ background: "var(--sky)", borderRadius: 16, padding: "10px 12px", gap: 10 }}>
            <Art src="/art/seal-seat.webp" alt="Pilot seal relaxing in an airplane seat" w={62} h={54} />
            <div className="col" style={{ gap: 2, fontSize: 13, lineHeight: 1.35 }}>
              {d.trip?.ret ? (
                <>
                  <span style={{ fontWeight: 800, fontSize: 14 }}>Flight home · {[d.trip.ret.airline, d.trip.ret.number].filter(Boolean).join(" ") || "your flight"}</span>
                  <span>{fmt(parse(d.trip.ret.date))}{d.trip.ret.departTime ? `, departs ${time12(d.trip.ret.departTime)}` : ""} from {d.trip.ret.from.code}. Gate shows about 2 hours before.</span>
                </>
              ) : (
                <>
                  <span style={{ fontWeight: 800, fontSize: 14 }}>Flight home · seat 14A</span>
                  <span>Boards 6:10 PM. Gate shows about 2 hours before. (Sample)</span>
                </>
              )}
            </div>
          </div>
        )}
        <button className="btn btn-sm btn-outline" onClick={() => toast("Offline guides are coming soon.")}>Save this guide offline</button>
      </section>

      <button className="btn btn-peach" onClick={() => setUi({ disrupt: !ui.disrupt })}>{ui.disrupt ? "Hide disruption planner" : "My plans changed"}</button>
      {ui.disrupt && (
        <section className="soft col" style={{ borderRadius: 22, padding: 16, gap: 10 }}>
          <div className="row" style={{ gap: 10 }}>
            <Art src="/art/seal-caution.webp" alt="Pilot seal holding a caution sign" w={62} h={72} />
            <div className="col" style={{ gap: 2 }}>
              <span style={{ fontWeight: 800, fontSize: 16 }}>{alert ? alert.title : "Flight home delayed 3 hours"}</span>
              <span style={{ fontSize: 13 }}>{alert?.sample ? "Sample alert · " : ""}2 plans are affected</span>
            </div>
          </div>
          <div style={{ background: "var(--card)", borderRadius: 14, padding: "10px 12px", fontSize: 13, lineHeight: 1.6 }}>
            {(alert?.changes || ["Airport ride at 4:40 PM → move to 7:40 PM", "Hotel checkout 11 AM → ask for late checkout"]).map((c) => <div key={c}>{c}</div>)}
          </div>
          <div className="grid2">
            <button className="btn btn-sm btn-primary" style={{ fontSize: 13 }} onClick={() => setUi({ disrupt: false, toast: "Airport ride moved to 7:40 PM. Late checkout request drafted. (Sample only.)" })}>Update both</button>
            <button className="btn btn-sm btn-outline" style={{ fontSize: 13 }} onClick={() => setUi({ disrupt: false })}>I'll handle it</button>
          </div>
        </section>
      )}
      <div className="grid2">
        <button className="btn btn-primary" style={{ fontSize: 14 }} onClick={() => toast("Travel pack PDFs are coming soon.")}>Travel pack (PDF)</button>
        <button className="btn btn-primary" style={{ fontSize: 14 }} onClick={() => toast("Calendar export is coming soon.")}>Add to calendar</button>
      </div>
      <button className="btn btn-outline" onClick={() => setUi({ recap: true })}>End trip and see recap</button>
    </>
  );
}
