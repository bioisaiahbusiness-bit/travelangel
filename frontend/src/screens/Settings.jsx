import { useApp } from "../context.js";
import { api } from "../api.js";
import { Chip, SwitchRow } from "../components/ui.jsx";

const SWITCHES = [
  ["simple", "Simple mode", "Just the next activity: time, place and what to do."],
  ["reduced", "Reduced motion", "Stops mascot animations and decorative movement."],
  ["quiet", "Quiet interface", "Hides mascots and optional suggestions."],
  ["dark", "Dark mode", "Darker colors that are easier on the eyes at night."],
  ["hc", "High contrast", "Stronger colors and edges."],
  ["readable", "Readable font", "Switches to Atkinson Hyperlegible, made for easy reading."],
];
const SIZES = [["Default", "13px"], ["Large", "15px"], ["Larger", "17px"]];
const FREQS = [["off", "Off"], ["gentle", "Gentle"], ["standard", "Standard"]];
const FREQ_DESC = { off: "No reminders. Everything stays in the app.", gentle: "One soft nudge 30 minutes before.", standard: "A heads-up at 60 minutes and again at 15." };
const REMIND_TYPES = [["leave", "Leave-by times"], ["pack", "Packing"], ["budget", "Budget check-ins"]];
const PREFS = [["quiet", "Quieter places"], ["breaks", "Scheduled breaks"], ["buffer", "Extra travel time"], ["written", "Written instructions"], ["prep", "Prepare in advance"]];

export default function Settings() {
  const { s, ref, plan, set, setUi, flip, go, toast, resetAll } = useApp();

  const deleteAll = async () => {
    if (!window.confirm("Delete all your Travel Angel data? This can't be undone.")) return;
    try {
      await api.deleteProfile();
      resetAll();
    } catch {
      toast("Couldn't delete right now. Is the backend running?");
    }
  };

  return (
    <>
      <div className="col" style={{ gap: 4 }}>
        <h1 className="h1">Comfort settings</h1>
        <p className="muted" style={{ fontSize: 14, lineHeight: 1.45 }}>Change these any time. You never need to share a diagnosis, and every setting here is free.</p>
      </div>
      <section className="card col" style={{ gap: 6 }}>
        <label htmlFor="first-name" className="label">Your first name (optional)</label>
        <input id="first-name" className="text-input" value={s.firstName || ""} maxLength={30} autoComplete="given-name"
          placeholder="So we can say hi" onChange={(e) => set({ firstName: e.target.value })} />
        <span className="small">Used to personalize greetings and alerts. Leave it empty if you prefer.</span>
      </section>
      <div className="grid2">
        <button className="btn btn-outline" onClick={() => go("setup")}>Travel basics</button>
        <button className="btn btn-outline" onClick={() => setUi({ features: true })}>What the app does</button>
      </div>

      <section className="card col" style={{ padding: "4px 16px 14px" }}>
        {SWITCHES.map(([key, label, desc]) => (
          <SwitchRow key={key} on={!!s[key]} onClick={() => set({ [key]: !s[key] })} label={label} desc={desc} />
        ))}
        <div className="col" style={{ gap: 8, paddingTop: 12 }}>
          <span className="label">Text size</span>
          <div className="grid3" style={{ gap: 6 }}>
            {SIZES.map(([label, fs], i) => <Chip key={label} on={s.textSize === i} onClick={() => set({ textSize: i })} style={{ fontSize: fs }}>{label}</Chip>)}
          </div>
        </div>
      </section>

      <h2 className="h2">Gentle reminders</h2>
      <section className="card col" style={{ gap: 10 }}>
        <div className="grid3" style={{ gap: 6 }}>
          {FREQS.map(([id, label]) => <Chip key={id} on={s.remind === id} onClick={() => set({ remind: id })} style={{ fontSize: 13 }}>{label}</Chip>)}
        </div>
        <span className="muted">{FREQ_DESC[s.remind]}</span>
        <span style={{ fontSize: 14, fontWeight: 800 }}>Remind me about</span>
        <div className="wrap">
          {REMIND_TYPES.map(([id, label]) => <Chip key={id} round check on={!!s.rt[id]} onClick={() => flip("rt", id)}>{label}</Chip>)}
        </div>
      </section>

      <h2 className="h2">Travel preferences</h2>
      <section className="card col" style={{ padding: "4px 16px 14px", gap: 10 }}>
        <SwitchRow on={s.apply} onClick={() => set({ apply: !s.apply })} label="Use these when planning" desc="Shapes your itinerary, guides and suggestions." />
        <div className="wrap">
          {PREFS.map(([id, label]) => <Chip key={id} round check on={!!s.prefs[id]} onClick={() => flip("prefs", id)}>{label}</Chip>)}
        </div>
        <span className="small">Optional. Only used to shape your plans.</span>
      </section>

      <h2 className="h2">Your plan</h2>
      <section className="card col" style={{ gap: 12 }}>
        {ref.plans.map((p) => (
          <div key={p.id} className="col" style={{ gap: 4 }}>
            <div className="row between">
              <span className="label">{p.name}</span>
              {plan === p.id && <span className="pill" style={{ background: "var(--sky)" }}>Your plan</span>}
            </div>
            <span className="muted">{p.summary}</span>
            <ul style={{ margin: "2px 0 0", paddingLeft: 18, fontSize: 13, lineHeight: 1.5 }}>
              {p.features.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>
        ))}
        <span className="small">Accessibility and comfort settings are always free, on every plan.</span>
      </section>

      <h2 className="h2">Your data</h2>
      <section className="card col" style={{ gap: 8 }}>
        <a className="btn btn-sm btn-outline row" style={{ justifyContent: "center", textDecoration: "none" }} href={api.exportUrl} download>Export my data</a>
        <button className="btn btn-sm btn-danger" onClick={deleteAll}>Delete all my data</button>
        <button className="btn btn-sm btn-primary" onClick={() => toast("Feedback form coming soon.")}>Send feedback</button>
        <span className="small">We never sell your data. Safety and entry info links to official sources.</span>
      </section>
    </>
  );
}
