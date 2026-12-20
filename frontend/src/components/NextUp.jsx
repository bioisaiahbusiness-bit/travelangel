import { useApp } from "../context.js";

/** Simple mode: just the next activity, with one big button. */
export default function NextUp() {
  const { d, flip } = useApp();
  const n = d.next || { name: d.name ? `All done for today, ${d.name}` : "All done for today", time: "—", loc: "—", bring: "Rest. You earned it." };
  return (
    <section className="hero col" style={{ padding: 20, gap: 10 }}>
      <span className="eyebrow" style={{ fontSize: 13, color: "var(--navy)" }}>Next up · {d.planDone} of {d.plan.length} done</span>
      <span className="display" style={{ fontSize: 28, lineHeight: 1.15 }}>{n.name}</span>
      <div className="col" style={{ background: "var(--card)", borderRadius: 16, padding: "12px 14px", gap: 6, fontSize: 15, lineHeight: 1.4 }}>
        <span><strong>When:</strong> {n.time}</span>
        <span><strong>Where:</strong> {n.loc}</span>
        <span><strong>Bring / do:</strong> {n.bring}</span>
      </div>
      <button className="btn btn-dark" style={{ minHeight: 52, fontSize: 16 }} disabled={!d.next} onClick={() => d.next && flip("done", d.next.id)}>Mark as done</button>
    </section>
  );
}
