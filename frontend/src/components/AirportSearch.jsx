import { useEffect, useId, useState } from "react";
import { api } from "../api.js";

/** Type a city, airport name or code, then pick from the matches. */
export default function AirportSearch({ label, placeholder = "City or airport code", onPick, exclude }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("");
  const inputId = useId();
  const listId = useId();

  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) { setResults([]); setStatus(""); return; }
    let cancelled = false;
    setStatus("Searching…");
    const timer = setTimeout(() => {
      api.searchAirports(query)
        .then((r) => {
          if (cancelled) return;
          const list = r.airports.filter((a) => a.code !== exclude);
          setResults(list);
          setStatus(list.length ? `${list.length} match${list.length === 1 ? "" : "es"}` : "No airports found. Try a city name or a 3-letter code.");
        })
        .catch(() => { if (!cancelled) setStatus("Airport search isn't working right now."); });
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [q, exclude]);

  const pick = (a) => { onPick(a); setQ(""); setResults([]); setStatus(""); };

  return (
    <div className="col" style={{ gap: 6 }}>
      <label htmlFor={inputId} style={{ fontSize: 14, fontWeight: 800 }}>{label}</label>
      <input
        id={inputId}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        aria-describedby={listId}
        className="text-input"
      />
      <span id={listId} className="small" role="status">{status}</span>
      {results.length > 0 && (
        <div className="list" style={{ padding: "0 12px" }}>
          {results.map((a) => (
            <button key={a.code} className="list-row" style={{ minHeight: 48 }} onClick={() => pick(a)}>
              <span className="pill" style={{ background: "var(--sky)", minWidth: 46, textAlign: "center" }}>{a.code}</span>
              <span className="col" style={{ gap: 1 }}>
                <span style={{ fontSize: 14, fontWeight: 800 }}>{a.city}{a.country ? `, ${a.country}` : ""}</span>
                <span className="small">{a.name}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
