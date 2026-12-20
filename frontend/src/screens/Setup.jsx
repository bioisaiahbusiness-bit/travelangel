import { useApp } from "../context.js";
import { money } from "../logic.js";
import { Art, Chip, Stepper } from "../components/ui.jsx";
import AirportSearch from "../components/AirportSearch.jsx";

export default function Setup() {
  const { s, d, ref, set, go } = useApp();
  return (
    <>
      <div className="row" style={{ gap: 10 }}>
        <Art src="/art/seal-checklist.webp" alt="Flight attendant seal with a checklist" w={72} h={100} bob />
        <div className="col" style={{ gap: 4 }}>
          <h1 className="h1">Your travel basics</h1>
          <p className="muted" style={{ fontSize: 14 }}>Used to find dates and places. Change these any time.</p>
        </div>
      </div>
      <section className="card col" style={{ gap: 10 }}>
        <div className="col" style={{ gap: 2 }}>
          <span className="label">Home airport</span>
          <span className="muted">{d.home ? `${d.home.code} · ${d.home.city} · ${d.home.name}` : s.airport}</span>
        </div>
        <div className="grid4">
          {ref.airports.map((a) => <Chip key={a.code} on={s.airport === a.code} onClick={() => set({ airport: a.code, home: a })}>{a.code}</Chip>)}
        </div>
        <AirportSearch label="Fly from somewhere else?" onPick={(a) => set({ airport: a.code, home: a })} />
      </section>
      <Stepper title="PTO days left this year" value={s.pto}
        onDown={() => set({ pto: Math.max(0, s.pto - 1) })} onUp={() => set({ pto: Math.min(40, s.pto + 1) })}
        downLabel="Fewer PTO days" upLabel="More PTO days" />
      <Stepper title="Usual trip budget" value={money(s.budget)}
        onDown={() => set({ budget: Math.max(100, s.budget - 100) })} onUp={() => set({ budget: s.budget + 100 })}
        downLabel="Lower budget by 100 dollars" upLabel="Raise budget by 100 dollars" />
      <Stepper title="Who's traveling" value={s.travelers === 1 ? "Just me" : `${s.travelers} travelers`}
        onDown={() => set({ travelers: Math.max(1, s.travelers - 1) })} onUp={() => set({ travelers: Math.min(6, s.travelers + 1) })}
        downLabel="Fewer travelers" upLabel="More travelers" />
      <button className="btn btn-primary" onClick={() => go("home")}>Looks good</button>
      <button className="btn btn-outline" onClick={() => go("settings")}>Comfort settings</button>
    </>
  );
}
