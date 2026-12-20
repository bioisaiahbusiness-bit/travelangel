import { useId, useState } from "react";
import { useApp } from "../context.js";
import AirportSearch from "./AirportSearch.jsx";

const blankLeg = () => ({ airline: "", number: "", date: "", departTime: "", arriveTime: "" });

function Field({ label, children, hint }) {
  const id = useId();
  return (
    <div className="col" style={{ gap: 4 }}>
      <label htmlFor={id} style={{ fontSize: 14, fontWeight: 800 }}>{label}</label>
      {children(id)}
      {hint && <span className="small">{hint}</span>}
    </div>
  );
}

function AirportField({ label, value, onPick, exclude }) {
  return (
    <div className="col" style={{ gap: 4 }}>
      {value ? (
        <div className="row between" style={{ gap: 8 }}>
          <div className="col">
            <span style={{ fontSize: 14, fontWeight: 800 }}>{label}</span>
            <span className="muted">{value.code} · {value.city}{value.name ? ` · ${value.name}` : ""}</span>
          </div>
          <button className="btn btn-sm btn-outline" onClick={() => onPick(null)} aria-label={`Change ${label.toLowerCase()} airport`}>Change</button>
        </div>
      ) : (
        <AirportSearch label={label} onPick={onPick} exclude={exclude} />
      )}
    </div>
  );
}

function LegFields({ leg, setLeg, title }) {
  const upd = (k) => (e) => setLeg({ ...leg, [k]: e.target.value });
  return (
    <>
      <h3 className="label" style={{ margin: "4px 0 0" }}>{title}</h3>
      <div className="grid2" style={{ gap: 10 }}>
        <Field label="Airline">{(id) => <input id={id} className="text-input" value={leg.airline} onChange={upd("airline")} placeholder="e.g. United" maxLength={40} />}</Field>
        <Field label="Flight number">{(id) => <input id={id} className="text-input" value={leg.number} onChange={upd("number")} placeholder="e.g. UA 1523" maxLength={10} />}</Field>
      </div>
      <Field label="Date">{(id) => <input id={id} type="date" className="text-input" value={leg.date} onChange={upd("date")} />}</Field>
      <div className="grid2" style={{ gap: 10 }}>
        <Field label="Departs">{(id) => <input id={id} type="time" className="text-input" value={leg.departTime} onChange={upd("departTime")} />}</Field>
        <Field label="Arrives">{(id) => <input id={id} type="time" className="text-input" value={leg.arriveTime} onChange={upd("arriveTime")} />}</Field>
      </div>
    </>
  );
}

/** Add a trip bought from an airline or another site. It becomes the active trip. */
export default function BookedFlightForm() {
  const { s, d, set, setUi, toast } = useApp();
  const [from, setFrom] = useState(d.home || null);
  const [to, setTo] = useState(null);
  const [out, setOut] = useState(blankLeg());
  const [hasReturn, setHasReturn] = useState(true);
  const [ret, setRet] = useState(blankLeg());
  const [confirmation, setConfirmation] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const close = () => setUi({ addFlight: false });

  const save = () => {
    if (!from || !to) return setError("Choose where the flight leaves from and where it goes.");
    if (from.code === to.code) return setError("The two airports need to be different.");
    if (!out.date) return setError("Add the date of your first flight.");
    if (hasReturn && !ret.date) return setError("Add the date of your flight home, or turn off \"I have a flight home\".");
    if (hasReturn && ret.date < out.date) return setError("The flight home is before the first flight.");
    const p = price.trim() ? Math.round(Number(price.replace(/[$,]/g, ""))) : null;
    if (price.trim() && !(p > 0)) return setError("Price paid should be a number, like 412.");
    const trip = {
      id: "t" + Date.now(),
      out: { ...out, from, to },
      ret: hasReturn ? { ...ret, airline: ret.airline || out.airline, from: to, to: from } : null,
      confirmation: confirmation.trim(),
      price: p,
    };
    set((prev) => ({ trips: [...(prev.trips || []), trip], activeTripId: trip.id }));
    setUi({ addFlight: false });
    toast(`Flight to ${to.city} saved. Your trip companion, prep and alerts now use it.`);
  };

  return (
    <section role="dialog" aria-modal="true" aria-labelledby="add-flight-title" className="overlay">
      <div className="row between">
        <h2 id="add-flight-title" className="h1" style={{ fontSize: 24 }}>Add a flight I booked</h2>
        <button onClick={close} aria-label="Close" className="icon-btn" style={{ width: 44, height: 44, border: "2px solid var(--navy)", background: "var(--card)", fontSize: 22 }}>×</button>
      </div>
      <p className="muted" style={{ fontSize: 14 }}>For flights you bought from an airline or another site. Travel Angel will plan, pack and watch for changes around it.</p>

      <section className="card col" style={{ gap: 10 }}>
        <AirportField label="From" value={from} onPick={setFrom} exclude={to?.code} />
        <AirportField label="To" value={to} onPick={setTo} exclude={from?.code} />
      </section>

      <section className="card col" style={{ gap: 10 }}>
        <LegFields title="Flight there" leg={out} setLeg={setOut} />
      </section>

      <section className="card col" style={{ gap: 10 }}>
        <button className="list-row" role="switch" aria-checked={hasReturn ? "true" : "false"} onClick={() => setHasReturn(!hasReturn)} style={{ padding: 0, minHeight: 48, borderBottom: "none" }}>
          <span className="label" style={{ flex: 1 }}>I have a flight home</span>
          <span className="switch-track"><span className="switch-knob" /></span>
        </button>
        {hasReturn && <LegFields title={`Flight home${to && from ? ` (${to.code} → ${from.code})` : ""}`} leg={ret} setLeg={setRet} />}
      </section>

      <section className="card col" style={{ gap: 10 }}>
        <Field label="Confirmation code (optional)">{(id) => <input id={id} className="text-input" value={confirmation} onChange={(e) => setConfirmation(e.target.value.toUpperCase())} maxLength={12} placeholder="e.g. ABC123" />}</Field>
        <Field label="Total price paid (optional)" hint="Used in your budget instead of the estimate.">{(id) => <input id={id} className="text-input" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 412" />}</Field>
      </section>

      {error && <div role="alert" className="soft" style={{ fontSize: 14, borderRadius: 14 }}>{error}</div>}
      <button className="btn btn-primary" onClick={save}>Save flight</button>
      <button className="btn btn-outline" onClick={close}>Cancel</button>
      <span className="small">{s.trips?.length ? `You have ${s.trips.length} saved flight${s.trips.length === 1 ? "" : "s"}. Manage them on the Prep screen.` : "You can remove it any time on the Prep screen."}</span>
    </section>
  );
}
