"""Sample data carried over from the Travel Angel prototype.

Everything here is placeholder content. Live prices, advisories and
holidays would come from real travel APIs later. Text in [BRACKETS]
marks a spot where real details still need to be filled in.
"""
from . import airports

# U.S. federal holidays used for the "Find days for me" planner (2027 sample year).
HOLIDAYS = [
    {"date": "2027-01-18", "name": "MLK Day"},
    {"date": "2027-02-15", "name": "Presidents' Day"},
    {"date": "2027-05-31", "name": "Memorial Day"},
    {"date": "2027-06-18", "name": "Juneteenth"},
    {"date": "2027-07-05", "name": "July 4th"},
    {"date": "2027-09-06", "name": "Labor Day"},
    {"date": "2027-10-11", "name": "Indigenous Peoples' Day"},
    {"date": "2027-11-25", "name": "Thanksgiving"},
    {"date": "2027-12-24", "name": "Christmas"},
]

# Curated destinations, split into Domestic (U.S.) and International.
# Costs are sample estimates in USD: hotel per night, food + local travel per day.
# Sample flight prices are estimated from the distance to your home airport.
# "airport" is the code used for flight search (Kyoto uses Osaka Kansai, KIX).
# "season" flags a weather note: "storm" (hurricane season) or "winter".
# "lang" picks the phrase-card language; "emergency" is the local emergency number.
def _d(id, airport, name, region, hotel, daily, passport, season="", lang="en", tz="", emergency=None):
    return {"id": id, "airport": airport, "name": name, "region": region, "hotel": hotel, "daily": daily,
            "passport": passport, "season": season, "lang": lang, "tz": tz, "emergency": emergency}


_EU = {"number": "112", "label": "Police, fire and ambulance"}

DESTINATIONS = [
    # Domestic
    _d("mia", "MIA", "Miami, FL", "domestic", 170, 60, False, "storm"),
    _d("mco", "MCO", "Orlando, FL", "domestic", 140, 55, False, "storm"),
    _d("chs", "CHS", "Charleston, SC", "domestic", 150, 60, False, "storm"),
    _d("sav", "SAV", "Savannah, GA", "domestic", 140, 55, False, "storm"),
    _d("msy", "MSY", "New Orleans, LA", "domestic", 150, 60, False, "storm", tz="Central time"),
    _d("bna", "BNA", "Nashville, TN", "domestic", 160, 60, False, tz="Central time"),
    _d("aus", "AUS", "Austin, TX", "domestic", 150, 55, False, tz="Central time"),
    _d("ord", "ORD", "Chicago, IL", "domestic", 160, 60, False, "winter", tz="Central time"),
    _d("dca", "DCA", "Washington, DC", "domestic", 180, 60, False),
    _d("bos", "BOS", "Boston, MA", "domestic", 190, 65, False, "winter"),
    _d("pwm", "PWM", "Portland, Maine", "domestic", 140, 60, False, "winter"),
    _d("den", "DEN", "Denver, CO", "domestic", 150, 60, False, "winter", tz="Mountain time"),
    _d("phx", "PHX", "Phoenix and Scottsdale, AZ", "domestic", 140, 55, False, tz="Arizona time"),
    _d("las", "LAS", "Las Vegas, NV", "domestic", 120, 65, False, tz="Pacific time"),
    _d("san", "SAN", "San Diego, CA", "domestic", 170, 60, False, tz="Pacific time"),
    _d("lax", "LAX", "Los Angeles, CA", "domestic", 180, 65, False, tz="Pacific time"),
    _d("sfo", "SFO", "San Francisco, CA", "domestic", 200, 70, False, tz="Pacific time"),
    _d("sea", "SEA", "Seattle, WA", "domestic", 170, 65, False, tz="Pacific time"),
    _d("hnl", "HNL", "Honolulu, HI", "domestic", 220, 70, False, tz="Hawaii time"),
    _d("sju", "SJU", "San Juan, Puerto Rico", "domestic", 150, 60, False, "storm", "es", "Atlantic time"),
    # International
    _d("mex", "MEX", "Mexico City, Mexico", "international", 110, 45, True, lang="es", tz="Mexico City time"),
    _d("cun", "CUN", "Cancún, Mexico", "international", 160, 55, True, "storm", "es", "Cancún time"),
    _d("puj", "PUJ", "Punta Cana, Dominican Republic", "international", 170, 55, True, "storm", "es", "Atlantic time"),
    _d("sjo", "SJO", "San José, Costa Rica", "international", 120, 50, True, lang="es", tz="Costa Rica time"),
    _d("ctg", "CTG", "Cartagena, Colombia", "international", 110, 45, True, lang="es", tz="Colombia time",
       emergency={"number": "123", "label": "Police, fire and ambulance"}),
    _d("yul", "YUL", "Montréal, Canada", "international", 170, 65, True, "winter", "fr"),
    _d("yvr", "YVR", "Vancouver, Canada", "international", 190, 65, True, tz="Pacific time"),
    _d("lhr", "LHR", "London, UK", "international", 210, 70, True, tz="UK time",
       emergency={"number": "999 / 112", "label": "Police, fire and ambulance"}),
    _d("dub", "DUB", "Dublin, Ireland", "international", 180, 65, True, tz="Irish time",
       emergency={"number": "112 / 999", "label": "Police, fire and ambulance"}),
    _d("cdg", "CDG", "Paris, France", "international", 200, 70, True, lang="fr", tz="Central European time", emergency=_EU),
    _d("ams", "AMS", "Amsterdam, Netherlands", "international", 190, 65, True, tz="Central European time", emergency=_EU),
    _d("bcn", "BCN", "Barcelona, Spain", "international", 160, 60, True, lang="es", tz="Central European time", emergency=_EU),
    _d("mad", "MAD", "Madrid, Spain", "international", 140, 55, True, lang="es", tz="Central European time", emergency=_EU),
    _d("lis", "LIS", "Lisbon, Portugal", "international", 130, 55, True, lang="pt", tz="Lisbon time", emergency=_EU),
    _d("fco", "FCO", "Rome, Italy", "international", 170, 60, True, lang="it", tz="Central European time", emergency=_EU),
    _d("ath", "ATH", "Athens, Greece", "international", 130, 50, True, tz="Greek time", emergency=_EU),
    _d("kef", "KEF", "Reykjavík, Iceland", "international", 210, 80, True, "winter", tz="Iceland time", emergency=_EU),
    _d("hnd", "HND", "Tokyo, Japan", "international", 150, 60, True, lang="ja", tz="Japan time",
       emergency={"number": "110 / 119", "label": "Police / fire and ambulance"}),
    _d("kyo", "KIX", "Kyoto, Japan", "international", 140, 60, True, lang="ja", tz="Japan time",
       emergency={"number": "110 / 119", "label": "Police / fire and ambulance"}),
    _d("icn", "ICN", "Seoul, South Korea", "international", 130, 55, True, tz="Korea time",
       emergency={"number": "112 / 119", "label": "Police / fire and ambulance"}),
    _d("bkk", "BKK", "Bangkok, Thailand", "international", 80, 35, True, tz="Thailand time",
       emergency={"number": "191 / 1669", "label": "Police / ambulance"}),
]

# Popular home airports shown as quick picks; you can search for any other.

QUICK_AIRPORTS = ["EWR", "JFK", "LGA", "PHL"]


def _act(id, time, name, optional, loc, bring):
    return {"id": id, "time": time, "name": name, "optional": optional, "loc": loc, "bring": bring}


# A sample day of activities for each pace. "optional" activities move to the
# next day when the traveler turns on "Low-energy day".
ACTIVITIES = {
    "relaxed": [
        _act("b", "9:30 AM", "Slow breakfast", False, "Hotel café", "Nothing to bring"),
        _act("w", "11:00 AM", "Old town walk", True, "Main plaza", "Comfortable shoes"),
        _act("r", "1:00 PM", "Downtime at the hotel", False, "Your room", "Rest. No plans."),
        _act("d", "6:30 PM", "Dinner reservation", False, "Restaurant [NAME]", "Reservation is under your name"),
    ],
    "balanced": [
        _act("b", "9:00 AM", "Breakfast near the hotel", False, "Hotel café", "Nothing to bring"),
        _act("w", "10:30 AM", "Old town walking tour", False, "Meet at the main plaza", "Tickets are on your phone"),
        _act("l", "12:30 PM", "Lunch", False, "Near the plaza", "Nothing to bring"),
        _act("u", "2:00 PM", "Museum (moved for rain)", True, "City museum", "Tickets are on your phone"),
        _act("d", "7:30 PM", "Dinner reservation", False, "Restaurant [NAME]", "Reservation is under your name"),
    ],
    "active": [
        _act("b", "8:00 AM", "Breakfast", False, "Hotel café", "Nothing to bring"),
        _act("w", "9:00 AM", "Old town walking tour", False, "Meet at the main plaza", "Tickets are on your phone"),
        _act("m", "11:00 AM", "Market visit", True, "Central market", "Small bills for vendors"),
        _act("l", "12:30 PM", "Lunch", False, "Central market", "Nothing to bring"),
        _act("u", "2:00 PM", "Museum", True, "City museum", "Tickets are on your phone"),
        _act("h", "4:30 PM", "Viewpoint hike", True, "Hill trailhead", "Water and good shoes"),
        _act("d", "7:30 PM", "Dinner reservation", False, "Restaurant [NAME]", "Reservation is under your name"),
    ],
}

# Activity ids that are meals or rest (they don't count toward a custom activity limit).
MEAL_IDS = ["b", "l", "d", "r"]

BREAK_ACTIVITY = _act("k", "Midday", "Break · 20 min of quiet time", False, "Anywhere calm", "Water and a snack")

PACE_DESCRIPTIONS = {
    "relaxed": "One or two main activities with lots of downtime.",
    "balanced": "A steady day with breaks between activities.",
    "active": "More activities with shorter gaps.",
    "custom": "You set the limit. Meals don't count toward it.",
}

LANGUAGES = {
    "es": {"name": "Spanish", "code": "es"},
    "pt": {"name": "Portuguese", "code": "pt-PT"},
    "fr": {"name": "French", "code": "fr-CA"},
    "ja": {"name": "Japanese", "code": "ja"},
    "it": {"name": "Italian", "code": "it"},
    "en": {"name": "English", "code": "en"},
}

DESTINATION_LANGUAGE = {d["id"]: d["lang"] for d in DESTINATIONS if d["lang"] != "en"}

PHRASES = [
    {
        "en": "I need a quiet place for a few minutes.",
        "it": "Ho bisogno di un posto tranquillo per qualche minuto.",
        "es": "Necesito un lugar tranquilo por unos minutos.",
        "pt": "Preciso de um lugar calmo durante alguns minutos.",
        "fr": "J'ai besoin d'un endroit calme pendant quelques minutes.",
        "ja": "数分間、静かな場所が必要です。",
    },
    {
        "en": "I have a food allergy to ___.",
        "it": "Ho un'allergia alimentare a ___.",
        "es": "Tengo alergia alimentaria a ___.",
        "pt": "Tenho alergia alimentar a ___.",
        "fr": "J'ai une allergie alimentaire à ___.",
        "ja": "私は___の食物アレルギーがあります。",
    },
    {
        "en": "Could you please write that down?",
        "it": "Potrebbe scriverlo, per favore?",
        "es": "¿Me lo podría escribir, por favor?",
        "pt": "Pode escrever isso, por favor?",
        "fr": "Pourriez-vous l'écrire, s'il vous plaît ?",
        "ja": "書いていただけますか？",
    },
    {
        "en": "I'm lost. Can you help me get to this address?",
        "it": "Mi sono perso/a. Può aiutarmi ad arrivare a questo indirizzo?",
        "es": "Estoy perdido/a. ¿Me puede ayudar a llegar a esta dirección?",
        "pt": "Estou perdido/a. Pode ajudar-me a chegar a esta morada?",
        "fr": "Je suis perdu(e). Pouvez-vous m'aider à aller à cette adresse ?",
        "ja": "道に迷いました。この住所への行き方を教えていただけますか？",
    },
]

# Emergency numbers that differ from 911.
EMERGENCY = {d["id"]: d["emergency"] for d in DESTINATIONS if d["emergency"]}

TIME_ZONES = {d["id"]: d["tz"] for d in DESTINATIONS if d["tz"]}

# Freemium plans. Accessibility (comfort) settings are always free.
# Which extras go into Angel Plus is still to be decided.
PLANS = [
    {
        "id": "free",
        "name": "Free",
        "summary": "Plan trips, track a budget and use every comfort setting.",
        "features": [
            "Trip planner and best-window finder",
            "Budget tracker",
            "Day-of companion and step-by-step guides",
            "All accessibility and comfort settings",
        ],
    },
    {
        "id": "plus",
        "name": "Angel Plus",
        "summary": "Extra help for frequent travelers. Coming soon.",
        "features": [
            "Unlimited flight searches (Free: 3 a day)",
            "[MORE PLUS FEATURES TO BE DECIDED]",
        ],
    },
]


def _destinations_with_coords():
    out = []
    for d in DESTINATIONS:
        ap = airports.find(d["airport"])
        out.append({**d, "lat": ap["lat"], "lon": ap["lon"], "country": ap["country"]})
    return out


def reference():
    return {
        "holidays": HOLIDAYS,
        "destinations": _destinations_with_coords(),
        "airports": [airports.find(c) for c in QUICK_AIRPORTS],
        "activities": ACTIVITIES,
        "mealIds": MEAL_IDS,
        "breakActivity": BREAK_ACTIVITY,
        "paceDescriptions": PACE_DESCRIPTIONS,
        "languages": LANGUAGES,
        "destinationLanguage": DESTINATION_LANGUAGE,
        "phrases": PHRASES,
        "emergency": EMERGENCY,
        "timeZones": TIME_ZONES,
        "plans": PLANS,
    }
