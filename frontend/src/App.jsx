import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api.js";
import { AppContext, useApp } from "./context.js";
import { DEFAULT_STATE, derive } from "./logic.js";
import { Art, Chip } from "./components/ui.jsx";
import Intro from "./screens/Intro.jsx";
import Home from "./screens/Home.jsx";
import Setup from "./screens/Setup.jsx";
import Plan from "./screens/Plan.jsx";
import Budget from "./screens/Budget.jsx";
import Trip from "./screens/Trip.jsx";
import Prep from "./screens/Prep.jsx";
import Settings from "./screens/Settings.jsx";
import MyDays from "./screens/MyDays.jsx";
import Features from "./components/Features.jsx";
import AlertPopup from "./components/AlertPopup.jsx";
import BookedFlightForm from "./components/BookedFlightForm.jsx";
import ConfirmDialog from "./components/ConfirmDialog.jsx";

const TABS = [
  ["home", "Home", "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"],
  ["plan", "Plan", "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"],
  ["budget", "Budget", "M3 7h15a3 3 0 0 1 3 3v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4v4M17 14h.01"],
  ["trip", "Trip", "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"],
  ["days", "My days", "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 7v5l3 2"],
  ["safety", "Prep", "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"],
];

const SCREENS = { home: Home, setup: Setup, plan: Plan, budget: Budget, trip: Trip, days: MyDays, safety: Prep, settings: Settings };
const INITIAL_UI = { tab: "home", calA: null, calB: null, view: null, card: null, recap: false, disrupt: false, toast: "", alertLater: false, addFlight: false, confirmHome: false, features: false };

export default function App() {
  const [ref, setRef] = useState(null);
  const [s, setS] = useState(null);
  const [plan, setPlan] = useState("free");
  const [ui, setUiState] = useState(INITIAL_UI);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const scrollRef = useRef(null);
  const loaded = useRef(false);
  const skipSave = useRef(false);

  // Load sample data and the saved profile from the backend.
  const load = () => {
    setLoadError(false);
    Promise.all([api.reference(), api.getProfile()])
      .then(([r, p]) => {
        setRef(r);
        setPlan(p.plan);
        setS({ ...DEFAULT_STATE, ...p.data });
        loaded.current = true;
      })
      .catch(() => setLoadError(true));
  };
  useEffect(load, []);

  // Save changes to the backend half a second after the last change.
  const pending = useRef(null);
  useEffect(() => {
    if (!loaded.current || !s) return;
    if (skipSave.current) { skipSave.current = false; return; }
    pending.current = s;
    const timer = setTimeout(() => {
      pending.current = null;
      api.saveProfile(s).then(() => setSaveError(false)).catch(() => setSaveError(true));
    }, 500);
    return () => clearTimeout(timer);
  }, [s]);

  // If the page closes or reloads before that, save right away.
  useEffect(() => {
    const flush = () => {
      if (!pending.current) return;
      fetch("/api/profile", {
        method: "PUT", keepalive: true, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: pending.current }),
      }).catch(() => {});
      pending.current = null;
    };
    const onHide = () => { if (document.visibilityState === "hidden") flush(); };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => { window.removeEventListener("pagehide", flush); document.removeEventListener("visibilitychange", onHide); };
  }, []);

  const d = useMemo(() => (s && ref ? derive(s, ui, ref) : null), [s, ui, ref]);

  // Check for disruptions (delays, cancellations) on the traveler's trip.
  const [alerts, setAlerts] = useState([]);
  const tripQuery = d ? {
    origin: d.origin, destination: d.dest.airport,
    depart_date: new Date(d.range.start).toISOString().slice(0, 10),
    return_date: new Date(d.range.end).toISOString().slice(0, 10),
    ...(d.trip?.out?.number ? { outbound_flight: d.trip.out.number } : {}),
    ...(d.trip?.ret?.number ? { return_flight: d.trip.ret.number } : {}),
  } : null;
  const tripKey = tripQuery ? JSON.stringify(tripQuery) : "";
  useEffect(() => {
    if (!tripQuery) return;
    let cancelled = false;
    api.tripAlerts(tripQuery).then((r) => { if (!cancelled) setAlerts(r.alerts); }).catch(() => {});
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripKey]);

  // Messages at the bottom disappear on their own after 5 seconds.
  useEffect(() => {
    if (!ui.toast) return;
    const timer = setTimeout(() => setUiState((prev) => ({ ...prev, toast: "" })), 5000);
    return () => clearTimeout(timer);
  }, [ui.toast]);

  if (loadError) {
    return (
      <div className="stage"><div className="app">
        <div className="center-screen">
          <img src="/art/seal-caution.webp" alt="Pilot seal holding a caution sign" style={{ width: 120, height: 140, objectFit: "contain" }} />
          <h1 className="h1">Can't reach the backend</h1>
          <p className="body">Travel Angel needs its Python server running. In Terminal, go to the <code>backend</code> folder and run <code>uvicorn app.main:app --reload</code>, then try again.</p>
          <button className="btn btn-primary" onClick={load}>Try again</button>
        </div>
      </div></div>
    );
  }
  if (!d) {
    return <div className="stage"><div className="app"><div className="center-screen"><Art src="/art/plane.webp" w={160} h={84} always bob /><p className="body">Loading…</p></div></div></div>;
  }

  const set = (patch) => setS((prev) => ({ ...prev, ...(typeof patch === "function" ? patch(prev) : patch) }));
  const setUi = (patch) => setUiState((prev) => ({ ...prev, ...patch }));
  const flip = (key, id) => set((prev) => ({ [key]: { ...prev[key], [id]: !prev[key][id] } }));
  const toast = (msg) => setUi({ toast: msg });
  const go = (tab) => {
    setUi({ tab, toast: "" });
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
  const resetAll = () => {
    skipSave.current = true; // Nothing is saved again until you change something.
    setS({ ...DEFAULT_STATE });
    setUiState(INITIAL_UI);
  };

  const ctx = { s, ui, d, ref, plan, alerts, set, setUi, flip, toast, go, resetAll };
  const Screen = SCREENS[ui.tab] || Home;
  const zoom = [1, 1.12, 1.25][s.textSize];
  const rootClass = ["app", s.dark ? "dark" : "", s.hc ? "hc" : ""].join(" ").trim();
  const font = s.readable ? "'Atkinson Hyperlegible', Nunito, sans-serif" : "Nunito, system-ui, sans-serif";

  return (
    <AppContext.Provider value={ctx}>
      <div className="stage">
        <div className={rootClass} style={{ fontFamily: font }}>
          <header className="topbar">
            <button className="logo-btn" onClick={() => setUi({ confirmHome: true })} aria-label="Travel Angel. Go to the welcome screen">
              <img src="/art/logo.webp" alt="" className="topbar-logo" />
            </button>
            <div className="row" style={{ gap: 6 }}>
              <span className="badge-gold">Sample data</span>
              <button className="icon-btn gear" onClick={() => go("settings")} aria-label="Comfort settings" aria-current={ui.tab === "settings" ? "page" : undefined}>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
              </button>
            </div>
          </header>
          {saveError && <div className="banner" role="status">Changes aren't saving. Is the backend still running?</div>}

          {!s.onboarded && <Intro />}

          <main className="scroll" ref={scrollRef}>
            <div className="stack" style={{ zoom, width: `${(100 / zoom).toFixed(3)}%` }}>
              <Screen />
            </div>
          </main>

          {ui.card != null && <PhraseCard />}
          {ui.recap && <Recap />}
          {ui.addFlight && <BookedFlightForm />}
          {ui.features && <Features />}
          {ui.tab === "home" && s.onboarded && !ui.alertLater && !ui.confirmHome && <AlertPopup />}
          {ui.confirmHome && (
            <ConfirmDialog
              title="Go to the welcome screen?"
              message="You'll see the opening screen again. Your trip, budget and settings stay saved."
              confirmLabel="Yes, go to welcome"
              onConfirm={() => { setUi({ confirmHome: false, addFlight: false, recap: false, card: null }); set({ onboarded: false }); }}
              onCancel={() => setUi({ confirmHome: false })}
            />
          )}

          {ui.toast && (
            <div className="toast" role="status">
              <Art src="/art/plane-toast.webp" w={54} h={38} />
              <span style={{ flex: 1, fontSize: 13, fontWeight: 700, lineHeight: 1.35 }}>{ui.toast}</span>
              <button onClick={() => setUi({ toast: "" })} aria-label="Dismiss">×</button>
            </div>
          )}

          <nav className="nav" aria-label="Main">
            {TABS.map(([id, label, path]) => (
              <button key={id} onClick={() => go(id)} aria-current={ui.tab === id ? "page" : undefined}>
                <span className="nav-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
                </span>
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </AppContext.Provider>
  );
}

function PhraseCard() {
  const { ui, d, ref, setUi } = useApp();
  const ph = ref.phrases[ui.card];
  const lang = ref.languages[d.lang];
  const close = () => setUi({ card: null });
  return (
    <section role="dialog" aria-label="Phrase card" className="overlay" style={{ padding: 24, gap: 16 }}>
      <div className="row" style={{ justifyContent: "flex-end" }}>
        <button onClick={close} aria-label="Close phrase card" className="icon-btn" style={{ width: 48, height: 48, border: "2px solid var(--navy)", background: "var(--card)", fontSize: 24 }}>×</button>
      </div>
      <div className="col" style={{ flex: 1, background: "var(--card)", border: "3px solid var(--sky)", borderRadius: 28, padding: "28px 24px", justifyContent: "center", gap: 20 }}>
        <span className="eyebrow" style={{ fontSize: 13 }}>{lang.name}</span>
        <span lang={lang.code} className="display" style={{ fontSize: 34, lineHeight: 1.25 }}>{ph[d.lang]}</span>
        {d.lang !== "en" && <span style={{ fontSize: 18, lineHeight: 1.4, color: "#3F4966" }}>{ph.en}</span>}
      </div>
      <button className="btn btn-primary" onClick={close}>Done</button>
    </section>
  );
}

function Recap() {
  const { s, d, setUi, flip } = useApp();
  const picks = [["down", "More downtime"], ["cheap", "Cheaper hotel"], ["longer", "Longer trip"], ["same", "Nothing, it was great"]];
  const money = (n) => (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-US");
  return (
    <section role="dialog" aria-label="Trip recap" className="overlay">
      <div className="row" style={{ gap: 10 }}>
        <Art src="/art/seal-beach.webp" alt="Seal relaxing in a beach chair" w={92} h={88} />
        <div className="col" style={{ gap: 2 }}>
          <h2 className="h1">Trip recap</h2>
          <span className="muted" style={{ fontSize: 14 }}>{d.dest.name} · {d.curDates}</span>
        </div>
      </div>
      <section className="card col" style={{ gap: 6, padding: 16 }}>
        <span className="display" style={{ fontSize: 24 }}>{money(d.committed)} of {money(s.budget)}</span>
        <span className="body">{d.rem >= 0 ? money(d.rem) + " under budget." : money(-d.rem) + " over budget."}</span>
        <span className="body">Biggest cost: <strong>{d.biggest.id === "h" ? "Hotel" : d.biggest.name} ({money(d.biggest.amount)})</strong></span>
        <span className="body">{s.travelers > 1 ? `Each person's share: ${money(Math.round(d.committed / s.travelers))}.` : "Traveling solo this time."}</span>
      </section>
      <span className="label">What would you change next time?</span>
      <div className="wrap">
        {picks.map(([id, label]) => <Chip key={id} round check on={!!s.rp[id]} onClick={() => flip("rp", id)}>{label}</Chip>)}
      </div>
      <button className="btn btn-primary" onClick={() => setUi({ recap: false, toast: "Recap saved. Your next estimates will use it." })}>Save recap</button>
      <button className="btn btn-outline" onClick={() => setUi({ recap: false })}>Back to trip</button>
    </section>
  );
}

