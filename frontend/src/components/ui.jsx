import { useApp } from "../context.js";

/** Mascot art. Hidden by "Quiet interface"; stops bobbing with "Reduced motion". */
export function Art({ src, alt = "", w, h, bob = false, always = false, style }) {
  const s = useApp()?.s || {};
  if (s.quiet && !always) return null;
  return (
    <img
      src={src}
      alt={alt}
      className={bob && !s.reduced ? "bob" : undefined}
      style={{ width: w, height: h, objectFit: "contain", flexShrink: 0, ...style }}
    />
  );
}

/** A label + value with − and + buttons. */
export function Stepper({ title, value, onDown, onUp, downLabel, upLabel, eyebrow = false }) {
  return (
    <section className="card row between" style={{ padding: "8px 8px 8px 16px" }}>
      <div className="col">
        <span className={eyebrow ? "eyebrow" : "label"}>{title}</span>
        <span className="big">{value}</span>
      </div>
      <div className="row" style={{ gap: 8 }}>
        <button className="icon-btn" onClick={onDown} aria-label={downLabel}>−</button>
        <button className="icon-btn" onClick={onUp} aria-label={upLabel}>+</button>
      </div>
    </section>
  );
}

export function MiniStepper({ onDown, onUp, downLabel, upLabel, children }) {
  return (
    <div className="row" style={{ gap: 8 }}>
      <button className="icon-btn" onClick={onDown} aria-label={downLabel}>−</button>
      {children}
      <button className="icon-btn" onClick={onUp} aria-label={upLabel}>+</button>
    </div>
  );
}

export function Chip({ on, onClick, round = false, check = false, children, style }) {
  return (
    <button className={"chip" + (round ? " round" : "")} aria-pressed={on ? "true" : "false"} onClick={onClick} style={style}>
      {check && on ? "✓ " : ""}{children}
    </button>
  );
}

export function Box({ on }) {
  return <span className={"box" + (on ? " on" : "")} aria-hidden="true">{on ? "✓" : ""}</span>;
}

/** A row in a list that ticks on and off. */
export function CheckRow({ on, onClick, children, role = "checkbox" }) {
  const aria = role === "checkbox" ? { role, "aria-checked": on ? "true" : "false" } : { "aria-pressed": on ? "true" : "false" };
  return (
    <button className="list-row" onClick={onClick} {...aria}>
      <Box on={on} />
      {children}
    </button>
  );
}

export function SwitchRow({ on, onClick, label, desc }) {
  return (
    <button className="list-row" role="switch" aria-checked={on ? "true" : "false"} onClick={onClick} style={{ minHeight: 64, padding: "10px 0" }}>
      <span className="col" style={{ flex: 1, gap: 2 }}>
        <span className="label">{label}</span>
        <span className="muted" style={{ lineHeight: 1.35 }}>{desc}</span>
      </span>
      <span className="switch-track"><span className="switch-knob" /></span>
    </button>
  );
}
