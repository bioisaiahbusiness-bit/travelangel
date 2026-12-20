import { useEffect, useRef } from "react";
import { useApp } from "../context.js";
import { Art } from "./ui.jsx";

// A plain list of what Travel Angel does. Keep this up to date as features change.
const SECTIONS = [
  ["Plan", [
    "Pick your days off on a calendar, or let the app find holiday windows that stretch your PTO furthest.",
    "See 41 popular places, split into Domestic and International, with sample costs for your dates and budget.",
    "Search for any destination or home airport by city or code.",
    "Search flights (sample flights until a Duffel key is added). Repeat searches are free; Free has 3 new searches a day.",
  ]],
  ["Budget", [
    "Set a budget or keep it open, and track costs as planned, booked or spent.",
    "Split costs with travel buddies and log quick purchases.",
  ]],
  ["Your trip", [
    "Add a flight you booked elsewhere. Your dates, budget, prep and alerts follow it.",
    "My days: your own plan for each day with locked blocks (flights, tickets) and flexible ones that move to make room.",
    "Find events: opens a web search for things happening during your trip.",
    "Trip companion: today's plan, pace, low-energy days and step-by-step guides for the airport, transfers and hotel.",
    "A calm pop-up if something changes with your trip (sample alerts for now), plus a disruption planner.",
    "Trip recap when you're home.",
  ]],
  ["Before you go", [
    "Checklist, packing list, reservations, phrase cards in the local language, emergency numbers and common scams.",
  ]],
  ["Comfort settings (always free)", [
    "Simple mode, reduced motion, quiet interface, dark mode, high contrast, readable font and text size.",
    "Gentle reminders and travel preferences that shape your plans.",
    "Your first name, if you'd like friendlier greetings.",
    "Export or delete all your data.",
  ]],
  ["Angel Plus", [
    "Unlimited flight searches. More perks to come.",
  ]],
];

export default function Features() {
  const { setUi } = useApp();
  const closeRef = useRef(null);
  const close = () => setUi({ features: false });
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") setUi({ features: false }); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section role="dialog" aria-modal="true" aria-labelledby="features-title" className="overlay">
      <div className="row between">
        <h2 id="features-title" className="h1" style={{ fontSize: 24 }}>What Travel Angel does</h2>
        <button ref={closeRef} onClick={close} aria-label="Close" className="icon-btn" style={{ width: 44, height: 44, border: "2px solid var(--navy)", background: "var(--card)", fontSize: 22 }}>×</button>
      </div>
      <div className="row" style={{ gap: 10 }}>
        <Art src="/art/seals-waving.webp" alt="" w={120} h={76} />
        <p className="body">A calm travel planner and trip companion. Here's everything it can do right now.</p>
      </div>
      {SECTIONS.map(([heading, items]) => (
        <section key={heading} className="card col" style={{ gap: 6 }}>
          <h3 className="label" style={{ margin: 0 }}>{heading}</h3>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.5 }}>
            {items.map((i) => <li key={i}>{i}</li>)}
          </ul>
        </section>
      ))}
      <p className="small">Prices, places and alerts marked "sample" are placeholders until real travel services are connected.</p>
      <button className="btn btn-primary" onClick={close}>Done</button>
    </section>
  );
}
