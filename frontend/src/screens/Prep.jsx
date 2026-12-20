import { useApp } from "../context.js";
import { fmt, parse, time12 } from "../logic.js";
import { Art, CheckRow } from "../components/ui.jsx";

export default function Prep() {
  const { s, d, ref, set, setUi, flip, toast } = useApp();
  const lang = ref.languages[d.lang];
  const legLine = (leg) => `${[leg.airline, leg.number].filter(Boolean).join(" ") || "Flight"} · ${leg.from.code} → ${leg.to.code} · ${fmt(parse(leg.date))}${leg.departTime ? ", " + time12(leg.departTime) : ""}`;
  const flightDocs = d.trip
    ? [["Flight there", legLine(d.trip.out), d.trip.confirmation || "Added"], ...(d.trip.ret ? [["Flight home", legLine(d.trip.ret), d.trip.confirmation || "Added"]] : [])]
    : [["Flight", `${s.airport} → ${d.dest.name.split(",")[0]} · ${fmt(d.range.start)}`, "[CODE]"]];
  const docs = [
    ...flightDocs,
    ["Hotel", `${d.TD - 1} nights · check-in 3 PM`, "[CODE]"],
    ["Walking tour", "Day 2 · 10:30 AM", "Tickets"],
    ...(d.dest.passport ? [["Passport", "Expires [DATE] · reminder 9 months ahead", "Saved"]] : []),
  ];

  return (
    <>
      <div className="row" style={{ gap: 10 }}>
        <Art src="/art/seal-checklist.webp" alt="Flight attendant seal with a checklist" w={84} h={116} bob />
        <div className="col" style={{ gap: 4 }}>
          <h1 className="h1">Before you go</h1>
          <p className="muted" style={{ fontSize: 14 }}>{d.dest.name}</p>
        </div>
      </div>
      <section className="note-sky row" style={{ gap: 10, alignItems: "flex-start" }}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: 1 }}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        <span style={{ fontSize: 13, lineHeight: 1.45 }}>Your profile is saved by your own Travel Angel server. You choose which preferences shape these tips.</span>
      </section>

      <h2 className="h2">Checklist · {d.checksDone} of {d.checks.length}</h2>
      <div className="list">
        {d.checks.map(([id, name]) => (
          <CheckRow key={id} on={!!s.checks[id]} onClick={() => flip("checks", id)}>
            <span style={{ fontSize: 14, fontWeight: 700 }}>{name}</span>
          </CheckRow>
        ))}
      </div>

      <div className="row" style={{ gap: 8 }}>
        <Art src="/art/seal-hurry.webp" w={52} h={44} />
        <h2 className="h2">Packing · {d.packDone} of {d.pack.length}</h2>
      </div>
      <div className="list">
        {d.pack.map(([id, name, why]) => (
          <CheckRow key={id} on={!!s.packed[id]} onClick={() => flip("packed", id)}>
            <span className="col" style={{ gap: 1 }}>
              <span className={s.packed[id] ? "strike" : undefined} style={{ fontSize: 14, fontWeight: 700 }}>{name}</span>
              {why && <span className="small">{why}</span>}
            </span>
          </CheckRow>
        ))}
      </div>

      <h2 className="h2">Reservations and documents</h2>
      <div className="list">
        {docs.map(([title, sub, code]) => (
          <div key={title} className="list-row" style={{ justifyContent: "space-between", gap: 10, minHeight: 56 }}>
            <span className="col" style={{ gap: 2 }}>
              <span style={{ fontSize: 14, fontWeight: 800 }}>{title}</span>
              <span className="small">{sub}</span>
            </span>
            <span className="pill" style={{ background: "var(--tan)" }}>{code}</span>
          </div>
        ))}
      </div>
      <button className="btn btn-sm btn-dashed" onClick={() => setUi({ addFlight: true })}>+ Add a flight I booked</button>
      {(s.trips || []).length > 0 && (
        <>
          <h2 className="h2">Your booked flights</h2>
          <div className="list">
            {s.trips.map((t) => {
              const active = t.id === s.activeTripId;
              return (
                <div key={t.id} className="list-row" style={{ flexDirection: "column", alignItems: "stretch", gap: 8, padding: "10px 0" }}>
                  <span className="col" style={{ gap: 2 }}>
                    <span style={{ fontSize: 14, fontWeight: 800 }}>{t.out.from.city} → {t.out.to.city}{active ? " · active trip" : ""}</span>
                    <span className="small">{fmt(parse(t.out.date))}{t.ret ? ` – ${fmt(parse(t.ret.date))}` : " · one way"}{t.confirmation ? ` · ${t.confirmation}` : ""}</span>
                  </span>
                  <div className="grid2">
                    {active
                      ? <button className="btn btn-sm btn-outline" onClick={() => set({ activeTripId: null })}>Stop using</button>
                      : <button className="btn btn-sm btn-primary" onClick={() => set({ activeTripId: t.id })}>Use this trip</button>}
                    <button className="btn btn-sm btn-danger" onClick={() => {
                      if (!window.confirm(`Remove your flight to ${t.out.to.city}?`)) return;
                      set((prev) => ({ trips: prev.trips.filter((x) => x.id !== t.id), activeTripId: prev.activeTripId === t.id ? null : prev.activeTripId }));
                    }}>Remove</button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      <p className="small">Coming later: forward confirmation emails and they'll show up here.</p>

      <h2 className="h2">Phrase cards</h2>
      <p className="muted">Tap one to show it full screen to staff. {d.lang === "en" ? "Shown in English for this trip." : `Shown in ${lang.name} with English underneath.`}</p>
      <div className="grid2">
        {ref.phrases.map((ph, i) => (
          <button key={i} onClick={() => setUi({ card: i })}
            style={{ minHeight: 76, textAlign: "left", padding: "10px 12px", border: "2px solid var(--tan)", borderRadius: 16, background: "var(--card)", fontWeight: 800, fontSize: 14, lineHeight: 1.3 }}>
            {ph.en}
          </button>
        ))}
      </div>

      <h2 className="h2">Emergency info</h2>
      <section className="card col" style={{ gap: 8 }}>
        <div className="row" style={{ alignItems: "baseline", gap: 10 }}>
          <span className="display" style={{ fontSize: 30 }}>{d.emergency.number}</span>
          <span style={{ fontSize: 13, fontWeight: 700 }}>{d.emergency.label}</span>
        </div>
        <span style={{ fontSize: 13, lineHeight: 1.4 }}>{d.dest.passport ? "U.S. Embassy or consulate: [ADDRESS] · [PHONE]" : "No embassy needed for this trip."}</span>
        <span style={{ fontSize: 13, lineHeight: 1.4 }}>Nearest hospital: [HOSPITAL NAME] · [PHONE]</span>
        <button className="btn btn-sm btn-dashed" style={{ background: "transparent" }} onClick={() => toast("Insurance card photos are coming soon.")}>Add insurance card photo</button>
        <span className="small">Will be saved in your travel pack, so it works offline.</span>
      </section>

      {!s.quiet && (
        <>
          <div className="row" style={{ gap: 8 }}>
            <Art src="/art/seal-caution.webp" w={42} h={48} />
            <h2 className="h2">Common scams</h2>
          </div>
          <div className="col" style={{ gap: 8 }}>
            {[["Unofficial airport taxis.", "Use the marked taxi stand or a ride app."], ["\"Free\" bracelets or photos.", "A payment is demanded after."], ["Card skimmers.", "Use ATMs inside banks, not standalone ones."]].map(([a, b]) => (
              <div key={a} className="card body" style={{ borderRadius: 16, padding: "12px 14px" }}><strong>{a}</strong> {b}</div>
            ))}
          </div>
        </>
      )}
      <p className="small">Source: U.S. State Department travel advisory · updated [DATE]</p>
    </>
  );
}
