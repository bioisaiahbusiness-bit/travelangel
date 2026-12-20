import { useEffect, useRef } from "react";
import { useApp } from "../context.js";
import { Art } from "./ui.jsx";

/** A calm pop-up on the home screen when something changed with the trip. */
export default function AlertPopup() {
  const { s, d, alerts, set, setUi, go } = useApp();
  const alert = alerts.find((a) => !s.dismissedAlerts[a.id]);
  const firstButton = useRef(null);

  useEffect(() => {
    if (!alert) return;
    firstButton.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") setUi({ alertLater: true }); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [alert?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!alert) return null;
  const dismiss = () => set((prev) => ({ dismissedAlerts: { ...prev.dismissedAlerts, [alert.id]: true } }));
  const review = () => { dismiss(); go("trip"); setUi({ disrupt: true }); };

  return (
    <div className="scrim">
      <section className="sheet" role="alertdialog" aria-modal="true" aria-labelledby="alert-title" aria-describedby="alert-message">
        <div className="row" style={{ gap: 12 }}>
          <Art src="/art/seal-caution.webp" alt="" w={62} h={72} />
          <div className="col" style={{ gap: 4 }}>
            {alert.sample && <span className="badge-gold" style={{ alignSelf: "flex-start" }}>Sample alert</span>}
            <h2 id="alert-title" className="h2" style={{ fontSize: 20 }}>{alert.title}</h2>
          </div>
        </div>
        <p id="alert-message" className="body">{alert.message}</p>
        {alert.changes?.length > 0 && (
          <div style={{ background: "var(--card)", borderRadius: 14, padding: "10px 12px", fontSize: 13, lineHeight: 1.6 }}>
            {alert.changes.map((c) => <div key={c}>{c}</div>)}
          </div>
        )}
        <p className="small">Take a breath{d.name ? `, ${d.name}` : ""}. Nothing changes until you choose.</p>
        <button ref={firstButton} className="btn btn-primary" onClick={review}>Review my plans</button>
        <div className="grid2">
          <button className="btn btn-sm btn-outline" onClick={() => setUi({ alertLater: true })}>Remind me later</button>
          <button className="btn btn-sm btn-outline" onClick={dismiss}>Dismiss</button>
        </div>
      </section>
    </div>
  );
}
