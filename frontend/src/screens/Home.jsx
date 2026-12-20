import { useApp } from "../context.js";
import { money, time12 } from "../logic.js";
import { Art } from "../components/ui.jsx";
import NextUp from "../components/NextUp.jsx";

export default function Home() {
  const { s, d, go, toast, setUi } = useApp();

  if (s.simple) {
    return (
      <>
        <NextUp />
        <button className="btn btn-outline" style={{ background: "var(--card)" }} onClick={() => go("trip")}>See the whole day</button>
        <p className="muted" style={{ lineHeight: 1.45 }}>Simple mode is on. Turn it off in Comfort settings to see everything.</p>
      </>
    );
  }

  const budgetTile = s.mode === "set" ? (d.rem < 0 ? money(-d.rem) + " over" : money(d.rem) + " left") : money(d.committed) + " so far";
  const tiles = [
    ["plan", "Find windows", `${s.pto} PTO days to plan with`],
    ["budget", "Budget", budgetTile],
    ["safety", "Before you go", `${d.checksDone} of ${d.checks.length} done`],
    ["settings", "Comfort settings", "Pace, text size, reminders"],
  ];

  return (
    <>
      <section className="hero col" style={{ borderRadius: 28, padding: "18px 20px 20px", alignItems: "center", textAlign: "center", gap: 6 }}>
        <Art src="/art/seals-waving.webp" alt="Pilot and flight attendant seal mascots waving" w={230} h={144} bob />
        <h1 className="h1" style={{ marginTop: 4 }}>{d.name ? `Hi, ${d.name}!` : "Hi there, traveler!"}</h1>
        <p style={{ fontSize: 15, lineHeight: 1.4 }}>Your next getaway is <strong>{d.daysLabel}</strong>.</p>
      </section>

      <section className="card col" style={{ borderRadius: 24, padding: 18, gap: 12 }}>
        <div className="row between" style={{ gap: 8 }}>
          <div className="col" style={{ gap: 3, minWidth: 0 }}>
            <span className="eyebrow">Next trip</span>
            <span className="display" style={{ fontSize: 21 }}>{d.dest.name}</span>
            <span className="muted" style={{ fontSize: 14 }}>{d.curDates}</span>
          </div>
          <Art src="/art/plane.webp" w={118} h={62} />
        </div>
        <div className="wrap">
          <span className="tag">{d.TD} days off</span>
          <span className="tag">{d.rPto} PTO days</span>
          <span className="tag">{d.dest.passport ? "Passport needed" : "No passport needed"}</span>
          {d.trip && <span className="tag" style={{ background: "var(--sky)" }}>Booked flight</span>}
        </div>
        {d.trip && (
          <span style={{ fontSize: 13, lineHeight: 1.4 }}>
            <strong>{[d.trip.out.airline, d.trip.out.number].filter(Boolean).join(" ") || "Your flight"}</strong> · {d.trip.out.from.code} → {d.trip.out.to.code}
            {d.trip.out.departTime ? ` · departs ${time12(d.trip.out.departTime)}` : ""}
          </span>
        )}
        <button className="btn btn-primary" onClick={() => go("trip")}>Open trip companion</button>
        <button className="btn btn-sm btn-outline" onClick={() => setUi({ addFlight: true })}>Add a flight I booked</button>
      </section>

      <div className="grid2" style={{ gap: 12 }}>
        {tiles.map(([tab, title, sub]) => (
          <button key={tab} className="tile" onClick={() => go(tab)}>
            <span className="tile-title">{title}</span>
            <span className="muted">{sub}</span>
          </button>
        ))}
      </div>

      <section className="soft row" style={{ padding: "12px 12px 12px 16px", gap: 12 }}>
        <div className="col" style={{ flex: 1, gap: 2 }}>
          <span className="label">{s.travelers === 1 ? "Traveling with someone?" : `Traveling with ${s.travelers - 1} other${s.travelers > 2 ? "s" : ""}`}</span>
          <span style={{ fontSize: 13, lineHeight: 1.35 }}>Share the plan and split costs fairly.</span>
        </div>
        <button className="btn btn-sm btn-primary" onClick={() => toast("Invites are coming soon. Your travel buddy will be able to see the plan and the budget.")}>Invite</button>
      </section>
    </>
  );
}
