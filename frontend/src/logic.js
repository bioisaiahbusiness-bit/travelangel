// Planning logic carried over from the prototype.
// Dates are stored as UTC midnight timestamps (milliseconds), like the prototype.

export const DAY = 86400000;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// The sample holiday calendar covers 2027; the calendar can show Dec 2026 – Dec 2027.
export const BASE_YEAR = 2027;

export const parse = (s) => { const p = s.split("-"); return Date.UTC(+p[0], +p[1] - 1, +p[2]); };
export const fmt = (t) => { const d = new Date(t); return `${DOW[d.getUTCDay()]}, ${MON[d.getUTCMonth()]} ${d.getUTCDate()}`; };
/** "14:05" → "2:05 PM". */
export const time12 = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(hhmm || "");
  if (!m) return "";
  const h = +m[1];
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? "AM" : "PM"}`;
};
export const money = (n) => (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-US");
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function todayUTC() {
  const d = new Date();
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
}

// U.S. territories count as domestic (no passport needed).
const US_AREAS = ["US", "PR", "VI", "GU", "AS", "MP"];
export const isDomestic = (country) => US_AREAS.includes(country);

function milesBetween(a, b) {
  const r = (x) => (x * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

/** Rough sample round-trip fare from distance. Real prices come from flight search. */
export function estimateFare(home, dest) {
  if (!home || home.lat == null || dest.lat == null) return 350;
  return Math.round((100 + 0.13 * milesBetween(home, dest)) / 10) * 10;
}

/** A destination made from any airport the traveler searched for. */
export function customDestination(ap) {
  const domestic = isDomestic(ap.country);
  return {
    id: "custom", airport: ap.code, name: `${ap.city}${ap.country && !domestic ? ", " + ap.country : ""} (${ap.code})`,
    region: domestic ? "domestic" : "international", hotel: 150, daily: 60, passport: !domestic,
    season: "", lang: "en", tz: domestic ? "" : "local time", lat: ap.lat, lon: ap.lon, country: ap.country, custom: true,
    emergency: domestic ? null : { number: "Look it up", label: "Find the local emergency number before you go" },
  };
}

export function holidayLookup(holidays) {
  const set = {}, name = {};
  holidays.forEach((h) => { const t = parse(h.date); set[t] = true; name[t] = h.name; });
  return { set, name };
}

const isWeekday = (t) => { const dw = new Date(t).getUTCDay(); return dw > 0 && dw < 6; };

/** PTO days needed between two dates (weekdays that aren't holidays). */
export function ptoFor(a, b, hset) {
  let n = 0;
  for (let t = a; t <= b; t += DAY) if (isWeekday(t) && !hset[t]) n++;
  return n;
}

/** For each holiday, the L-day window around it that uses the fewest PTO days. */
export function windows(L, holidays, hset) {
  return holidays.map((h) => {
    const hd = parse(h.date);
    let best = null;
    for (let s = hd - (L - 1) * DAY; s <= hd; s += DAY) {
      let pto = 0;
      for (let i = 0; i < L; i++) { const t = s + i * DAY; if (isWeekday(t) && !hset[t]) pto++; }
      const sat = new Date(s).getUTCDay() === 6;
      if (!best || pto < best.pto || (pto === best.pto && sat && !best.sat)) best = { start: s, pto, sat };
    }
    return { key: h.date, hol: h.name, start: best.start, end: best.start + (L - 1) * DAY, pto: best.pto };
  });
}

export const DEFAULT_STATE = {
  onboarded: false,
  pto: 12, len: 9, planMode: "pick", range: null, dest: null, airport: "EWR", home: null, travelers: 1,
  placesTab: "domestic", customDest: null, dismissedAlerts: {},
  firstName: "", trips: [], activeTripId: null, blocks: [],
  mode: "set", budget: 2000,
  items: [
    { id: "f", name: "Flights (round trip)", amt: 260, st: "booked" },
    { id: "h", name: "Hotel", amt: 960, st: "booked" },
    { id: "c", name: "Rental car", amt: 210, st: "planned" },
    { id: "food", name: "Food & local travel", amt: 420, st: "planned" },
    { id: "t", name: "Walking tour", amt: 65, st: "actual" },
  ],
  checks: { a: true }, done: { b: true }, packed: {}, rp: {},
  simple: false, reduced: false, quiet: false, dark: false, hc: false, readable: false, textSize: 0,
  remind: "gentle", rt: { leave: true, pack: true, budget: false },
  apply: true, prefs: { quiet: true, breaks: false, buffer: true, written: false, prep: false },
  pace: "balanced", customMax: 3, low: false, guide: "depart", gdone: { "depart:0": true }, gopen: {},
};

const NEXT_STATUS = { planned: "booked", booked: "actual", actual: "planned" };
export const nextStatus = (st) => NEXT_STATUS[st];
export const STATUS_PILL = { planned: ["var(--tan)", "Planned"], booked: ["var(--sky)", "Booked"], actual: ["var(--peach)", "Spent"] };

/**
 * Works out everything the screens show from the saved state (s),
 * the screen-only state (ui) and the sample data (ref).
 */
export function derive(s, ui, ref) {
  const { set: hset, name: hname } = holidayLookup(ref.holidays);
  const pref = (k) => s.apply && s.prefs[k];
  const L = s.len;
  const t0 = todayUTC();

  // Best windows around holidays that fit the PTO left.
  const wins = windows(L, ref.holidays, hset)
    .filter((w) => w.pto <= s.pto)
    .sort((a, b) => L / Math.max(b.pto, 0.5) - L / Math.max(a.pto, 0.5) || a.start - b.start)
    .slice(0, 4);
  const best = wins[0] || null;
  // A flight you booked elsewhere sets the trip's dates, place and starting airport.
  const trip = (s.trips || []).find((x) => x.id === s.activeTripId) || null;
  const range = trip
    ? { start: parse(trip.out.date), end: trip.ret ? parse(trip.ret.date) : parse(trip.out.date) + (L - 1) * DAY }
    : s.range || (best ? { start: best.start, end: best.end } : { start: parse("2027-02-13"), end: parse("2027-02-21") });
  const TD = Math.round((range.end - range.start) / DAY) + 1;
  const rPto = ptoFor(range.start, range.end, hset);
  const mon = new Date(range.start).getUTCMonth();

  // Home airport (with map position, for sample fare estimates).
  const home = (s.home && s.home.code === s.airport) ? s.home : ref.airports.find((a) => a.code === s.airport) || null;

  // Places that fit the budget for these dates.
  // Skip any place that's at your own home airport.
  const destinations = ref.destinations.concat(s.customDest ? [s.customDest] : [])
    .filter((d) => d.airport !== s.airport)
    .map((d) => ({ ...d, flight: estimateFare(home, d) }));
  const all = destinations
    .map((d) => ({ d, total: d.flight + d.hotel * (TD - 1) + d.daily * TD }))
    .sort((x, y) => x.total - y.total);
  all.forEach((x) => { x.fits = x.total <= s.budget; });
  const chosen = all.find((x) => x.d.id === s.dest) || all.find((x) => x.fits) || all[0];
  let dest = chosen.d;
  if (trip) {
    const known = ref.destinations.find((x) => x.airport === trip.out.to.code);
    const base = known || { ...customDestination(trip.out.to), id: "booked" };
    dest = { ...base, flight: estimateFare(trip.out.from, base) };
  }
  const inTab = all.filter((x) => x.d.region === s.placesTab);
  const fit = inTab.filter((x) => x.fits);
  const over = inTab.filter((x) => !x.fits).slice(0, 2);
  // Always list the chosen place and your own search, even when over budget.
  for (const x of inTab) {
    if ((x.d.id === dest.id || x.d.custom) && !fit.includes(x) && !over.includes(x)) over.push(x);
  }
  const waiting = s.planMode === "pick" && ui.calA != null && ui.calB == null;
  const seasonNote = (d) =>
    d.season === "storm" && mon >= 5 && mon <= 10 ? "Hurricane season: watch the forecast and consider travel insurance."
      : d.season === "winter" && (mon >= 11 || mon <= 2) ? "Cold and snowy this time of year." : "";
  const places = waiting ? [] : fit.concat(over).map((x) => ({
    id: x.d.id, name: x.d.name, selected: x.d.id === dest.id, custom: !!x.d.custom,
    doc: x.d.passport ? "Passport needed" : "No passport needed",
    total: "est. " + money(x.total), fits: x.fits,
    badge: x.fits ? "Fits budget" : money(x.total - s.budget) + " over",
    breakdown: `Flights from ${s.airport} ~${money(x.d.flight)} · hotel ${money(x.d.hotel)}/night · ${money(x.d.daily)}/day` + (x.d.custom ? " (typical costs)" : ""),
    note: seasonNote(x.d),
  }));

  // Calendar month grid. "view" counts months from January of BASE_YEAR.
  const view = ui.view != null ? ui.view : (new Date(range.start).getUTCFullYear() - BASE_YEAR) * 12 + mon;
  const vd = new Date(Date.UTC(BASE_YEAR, view, 1));
  const Y = vd.getUTCFullYear(), M = vd.getUTCMonth();
  const dim = new Date(Date.UTC(Y, M + 1, 0)).getUTCDate();
  const selA = ui.calA != null ? ui.calA : range.start;
  const selB = ui.calA != null ? ui.calB : range.end;
  const cal = [];
  for (let i = 0; i < vd.getUTCDay(); i++) cal.push(null);
  for (let dd = 1; dd <= dim; dd++) {
    const t = Date.UTC(Y, M, dd), isEnd = t === selA || t === selB, inR = selB != null && t > selA && t < selB, hol = hname[t];
    cal.push({ t, num: dd, past: t < t0, isEnd, inR, hol, aria: fmt(t) + (hol ? ", " + hol : "") + (isEnd ? ", selected" : "") });
  }
  const hols = ref.holidays.filter((h) => { const t = parse(h.date); return t >= range.start && t <= range.end; }).map((h) => h.name);
  const rangeLabel = waiting ? "First day off: " + fmt(ui.calA) : fmt(range.start) + " – " + fmt(range.end);
  const rangeSub = waiting ? "Now tap your last day off (up to 21 days)."
    : `${TD} days · uses ${plural(rPto, "PTO day")}` + (hols.length ? " · includes " + hols.join(", ") : "") + (rPto > s.pto ? ` · more than your ${s.pto} PTO days` : "");

  // Packing list.
  const stormNow = dest.season === "storm" && mon >= 5 && mon <= 10;
  const winterNow = dest.season === "winter" && (mon >= 11 || mon <= 2);
  const pack = [
    ["clothes", TD > 7 ? "Clothes for 7 days + laundry kit" : `Clothes for ${TD} days`, ""],
    ["charge", "Phone charger and battery pack", ""],
    ["meds", "Medications in your carry-on", ""],
    ["id", dest.passport ? "Passport" : "REAL ID or passport", ""],
    ["rain", "Compact umbrella or rain jacket", "Rain in the forecast"],
  ];
  if (winterNow) pack.push(["warm", "Warm layers, hat and gloves", "Cold this time of year"]);
  if (stormNow) pack.push(["ins", "Travel insurance details", "Hurricane season"]);
  if (pref("quiet")) pack.push(["ear", "Earplugs or noise-canceling headphones", "From your preferences"]);
  if (pref("breaks")) pack.push(["snack", "Snacks and a water bottle", "For your scheduled breaks"]);

  // Budget.
  const flightCost = trip && trip.price ? trip.price : dest.flight;
  const amtOf = (it) => it.id === "f" ? flightCost : it.id === "h" ? dest.hotel * (TD - 1) : it.id === "food" ? dest.daily * TD : it.amt;
  const sum = { planned: 0, booked: 0, actual: 0 };
  s.items.forEach((it) => { sum[it.st] += amtOf(it); });
  const committed = sum.booked + sum.actual;
  const rem = s.budget - committed;
  const pct = (n) => Math.max(0, Math.min(100, (n / s.budget) * 100)).toFixed(1) + "%";
  const items = s.items.map((it) => ({ ...it, label: it.id === "h" ? `Hotel · ${TD - 1} nights` : it.name, amount: amtOf(it) }));
  const biggest = items.slice().sort((x, y) => y.amount - x.amount)[0];

  // Before-you-go checklist.
  const checks = [
    ["a", dest.passport ? "Passport valid 6+ months past return" : "REAL ID or passport for your flight"],
    ["b", "Travel insurance covers delays"],
    ["c", "Emergency contacts saved offline"],
    ["d", "Itinerary shared with someone at home"],
  ];
  if (pref("prep")) checks.push(["e", "Read the airport steps the day before"]);
  const checksDone = checks.filter((c) => s.checks[c[0]]).length;

  // Today's plan.
  let acts;
  if (s.pace === "custom") {
    let n = 0;
    acts = ref.activities.active.filter((a) => { if (ref.mealIds.includes(a.id)) return true; n++; return n <= s.customMax; });
  } else acts = ref.activities[s.pace].slice();
  if (pref("breaks") && s.pace !== "relaxed") acts.splice(2, 0, ref.breakActivity);
  let moved = 0;
  if (s.low) acts = acts.filter((a) => { if (a.optional) { moved++; return false; } return true; });
  const plan = acts.map((a) => ({ ...a, done: !!s.done[a.id] }));
  const next = plan.find((p) => !p.done) || null;

  // Step-by-step guides.
  const leave = pref("buffer") ? "3:25 PM" : "3:40 PM";
  const GUIDES = {
    depart: ["Airport", "/art/seal-hurry.webp", [
      ["Check in on the airline app", "Check-in opens 24 hours before. Your boarding pass is saved in your travel pack."],
      ["Leave for the airport by " + leave, pref("buffer") ? "This includes your extra travel time. A taxi takes about 25 min." : "A taxi takes about 25 min."],
      ["Drop off checked bags", "Skip this if you only have a carry-on. Have your ID ready at the counter."],
      ["Go through security", "Liquids in a clear bag and laptop out. Lanes at the far end are often quieter."],
      ["Find your gate", "Gate numbers show on airport screens and in the app about 2 hours before."],
      ["Board when your group is called", "Your group number is on your boarding pass."],
    ]],
    transfer: ["Transfer", "/art/seal-taxi.webp", [
      ["Follow signs for ground transportation", "Look for the taxi or rideshare symbol."],
      ["Go to the official taxi stand", "Skip anyone offering rides inside the terminal."],
      ["Show the driver your hotel address", "It's saved in your travel pack, in the local language too."],
      ["Log the fare", "Open Budget, then tap Log a purchase."],
    ]],
    hotel: ["Hotel check-in", "/art/plane-small.webp", [
      ["Have your ID and booking ready", "The confirmation is in your travel pack."],
      ...(pref("quiet") ? [["Ask for a quiet room", "Away from elevators and ice machines. You set this in your preferences."]] : []),
      ["Ask for the Wi-Fi and checkout time", "Checkout is usually 11 AM. You can ask about late checkout."],
      ["Save your room number", "Add it to your phone notes so you don't have to remember it."],
    ]],
    ret: ["Return trip", "/art/seal-hurry.webp", [
      ["Pack the night before", "Use your packing list. Leave chargers out until morning."],
      ["Check out of the hotel", "Return keys and look around the room one last time."],
      ["Leave for the airport by " + leave, "Same timing rules as your first flight."],
      ["Follow the airport steps", "Open the Airport guide when you arrive."],
    ]],
  };
  const [guideName, guideArt, guideSteps] = GUIDES[s.guide];
  const steps = guideSteps.map(([title, detail], i) => {
    const id = `${s.guide}:${i}`;
    const open = pref("written") ? !s.gopen[id] : !!s.gopen[id];
    return { id, title, detail, done: !!s.gdone[id], open };
  });
  const stepsDone = steps.filter((x) => x.done).length;

  // Reminders.
  let reminderText = { gentle: "One gentle reminder 30 min before each activity", standard: "Reminders 60 and 15 min before each activity" }[s.remind] || "";
  const types = [["leave", "Leave-by"], ["pack", "Packing"], ["budget", "Budget"]].filter((t) => s.rt[t[0]]).map((t) => t[1].toLowerCase());
  if (reminderText && types.length) reminderText += " · also " + types.join(", ") + ".";
  else if (reminderText) reminderText += ".";

  const lang = (dest.lang && ref.languages[dest.lang]) ? dest.lang : "en";
  const emergency = dest.emergency || { number: "911", label: "Police, fire and ambulance" };
  const days = Math.round((range.start - t0) / DAY);

  return {
    L, wins, range, TD, rPto, dest, home, places, waiting, fitCount: fit.length, tabCount: inTab.length,
    trip, origin: trip ? trip.out.from.code : s.airport, name: (s.firstName || "").trim(),
    view, monthLabel: `${MONTHS[M]} ${Y}`, cal, rangeLabel, rangeSub,
    pack, packDone: pack.filter((p) => s.packed[p[0]]).length,
    sum, committed, rem, items, biggest, barCommitted: pct(committed), barPlanned: pct(Math.min(sum.planned, Math.max(rem, 0))),
    share: Math.round((committed + sum.planned) / s.travelers),
    checks, checksDone,
    plan, next, planDone: plan.filter((p) => p.done).length, moved,
    guideName, guideArt, guideSteps, steps, stepsDone,
    reminderText, lang, emergency,
    tz: dest.tz || "Eastern time",
    curDates: fmt(range.start) + " – " + fmt(range.end),
    daysLabel: days <= 0 ? "here!" : `${days} days away`,
    transportText: pref("buffer")
      ? "Taxi about 12 min, roughly $14. Leave by 7:00 PM, which includes a 15 min buffer."
      : "Taxi about 12 min, roughly $14. Or the bus in 25 min for $2.",
  };
}
