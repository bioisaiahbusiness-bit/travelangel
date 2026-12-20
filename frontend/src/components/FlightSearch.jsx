import { useEffect, useState } from "react";
import { useApp } from "../context.js";
import { api } from "../api.js";

const isoDay = (t) => new Date(t).toISOString().slice(0, 10);

// Duffel gives local airport times like "2027-01-16T08:05:00". Show them as-is.
function timeLabel(iso) {
  const m = /T(\d{2}):(\d{2})/.exec(iso || "");
  if (!m) return "";
  const h = +m[1];
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? "AM" : "PM"}`;
}

function priceLabel(n, currency) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency || "USD", maximumFractionDigits: 0 }).format(n);
}

function leftLabel(status, left) {
  if (!status) return "";
  if (!status.hasKey) return "Sample mode: add a Duffel key for real flights.";
  if (left == null) return "Angel Plus: unlimited searches.";
  return `${left} of ${status.freeDailyLimit} free searches left today. Repeat searches are free.`;
}

/** Search real flights for the chosen dates and destination (through our backend, never directly). */
export default function FlightSearch() {
  const { s, d } = useApp();
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const query = {
    origin: s.airport,
    destination: d.dest.airport,
    depart_date: isoDay(d.range.start),
    return_date: isoDay(d.range.end),
    adults: s.travelers,
  };
  const queryKey = JSON.stringify(query);

  useEffect(() => { api.flightStatus().then(setStatus).catch(() => {}); }, []);
  useEffect(() => { setResult(null); setError(""); }, [queryKey]); // New trip details, new search.

  const run = async () => {
    setBusy(true); setError("");
    try {
      const r = await api.searchFlights(query);
      setResult(r);
      setStatus((st) => (st ? { ...st, searchesLeft: r.searchesLeft } : st));
    } catch (e) {
      setError(e.message || "Flight search didn't work. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const left = result ? result.searchesLeft : status?.searchesLeft;

  return (
    <section className="card col" style={{ gap: 10 }}>
      <div className="col" style={{ gap: 2 }}>
        <h2 className="h2">Flights</h2>
        <span className="muted">
          {query.origin} → {query.destination} ({d.dest.name.split(",")[0]}) · {d.curDates} · {s.travelers === 1 ? "1 traveler" : `${s.travelers} travelers`}
        </span>
      </div>
      <button className="btn btn-primary" onClick={run} disabled={busy} aria-busy={busy ? "true" : "false"}>
        {busy ? "Searching…" : "Search flights"}
      </button>
      <span className="small">{leftLabel(status, left)}</span>

      {error && <div role="alert" className="soft" style={{ fontSize: 13, lineHeight: 1.4, borderRadius: 14 }}>{error}</div>}

      {result && (
        <div className="col" style={{ gap: 8 }}>
          {result.mode === "sample" && (
            <div role="status" className="badge-gold" style={{ borderRadius: 14, padding: "8px 10px", lineHeight: 1.4 }}>{result.message}</div>
          )}
          {result.mode === "test" && (
            <span className="small">Duffel test mode: these are pretend flights for trying things out.</span>
          )}
          {result.cached && <span className="small">Showing your earlier search (didn't use a search).</span>}
          {result.offers.length === 0 && <span className="body">No flights found for these dates. Try different days.</span>}
          {result.offers.map((o) => (
            <div key={o.id} className="col" style={{ border: "2px solid var(--tan)", borderRadius: 16, padding: "10px 12px", gap: 6 }}>
              <div className="row between">
                <span style={{ fontWeight: 800, fontSize: 15 }}>{o.airline}</span>
                <span style={{ fontWeight: 800, fontSize: 16 }}>{priceLabel(o.price, o.currency)}</span>
              </div>
              {o.slices.map((sl, i) => (
                <span key={i} style={{ fontSize: 13, lineHeight: 1.4 }}>
                  <strong>{i === 0 ? "Out" : "Back"}:</strong> {sl.from} {timeLabel(sl.departAt)} → {sl.to} {timeLabel(sl.arriveAt)}
                  {" · "}{sl.stops === 0 ? "nonstop" : `${sl.stops} stop${sl.stops > 1 ? "s" : ""}`}{sl.duration ? ` · ${sl.duration}` : ""}
                </span>
              ))}
            </div>
          ))}
          {result.offers.length > 0 && <span className="small">Total price for all travelers. Booking isn't available yet.</span>}
        </div>
      )}
    </section>
  );
}
