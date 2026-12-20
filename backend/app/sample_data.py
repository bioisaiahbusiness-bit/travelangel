"""Sample data carried over from the Travel Angel prototype.

Everything here is placeholder content. Live prices, advisories and
holidays would come from real travel APIs later. Text in [BRACKETS]
marks a spot where real details still need to be filled in.
"""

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

# Estimated costs in USD: round-trip flight, hotel per night, food + local travel per day.
# "airport" is the code used for flight search (Kyoto uses Osaka Kansai, KIX).
# "season" flags a weather note: "storm" (hurricane season) or "winter".
DESTINATIONS = [
    {"id": "mex", "airport": "MEX", "name": "Mexico City, Mexico", "flight": 390, "hotel": 110, "daily": 45, "passport": True, "season": ""},
    {"id": "sjo", "airport": "SJO", "name": "San José, Costa Rica", "flight": 510, "hotel": 120, "daily": 50, "passport": True, "season": ""},
    {"id": "pwm", "airport": "PWM", "name": "Portland, Maine", "flight": 220, "hotel": 140, "daily": 60, "passport": False, "season": "winter"},
    {"id": "chs", "airport": "CHS", "name": "Charleston, SC", "flight": 210, "hotel": 150, "daily": 60, "passport": False, "season": ""},
    {"id": "sju", "airport": "SJU", "name": "San Juan, Puerto Rico", "flight": 270, "hotel": 150, "daily": 60, "passport": False, "season": "storm"},
    {"id": "mia", "airport": "MIA", "name": "Miami, FL", "flight": 200, "hotel": 170, "daily": 60, "passport": False, "season": "storm"},
    {"id": "yul", "airport": "YUL", "name": "Montréal, Canada", "flight": 320, "hotel": 170, "daily": 65, "passport": True, "season": "winter"},
    {"id": "lis", "airport": "LIS", "name": "Lisbon, Portugal", "flight": 610, "hotel": 130, "daily": 55, "passport": True, "season": ""},
    {"id": "kyo", "airport": "KIX", "name": "Kyoto, Japan", "flight": 1100, "hotel": 140, "daily": 60, "passport": True, "season": ""},
]

AIRPORTS = ["EWR", "JFK", "LGA", "PHL"]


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
    "en": {"name": "English", "code": "en"},
}

DESTINATION_LANGUAGE = {"mex": "es", "sjo": "es", "sju": "es", "lis": "pt", "yul": "fr", "kyo": "ja"}

PHRASES = [
    {
        "en": "I need a quiet place for a few minutes.",
        "es": "Necesito un lugar tranquilo por unos minutos.",
        "pt": "Preciso de um lugar calmo durante alguns minutos.",
        "fr": "J'ai besoin d'un endroit calme pendant quelques minutes.",
        "ja": "数分間、静かな場所が必要です。",
    },
    {
        "en": "I have a food allergy to ___.",
        "es": "Tengo alergia alimentaria a ___.",
        "pt": "Tenho alergia alimentar a ___.",
        "fr": "J'ai une allergie alimentaire à ___.",
        "ja": "私は___の食物アレルギーがあります。",
    },
    {
        "en": "Could you please write that down?",
        "es": "¿Me lo podría escribir, por favor?",
        "pt": "Pode escrever isso, por favor?",
        "fr": "Pourriez-vous l'écrire, s'il vous plaît ?",
        "ja": "書いていただけますか？",
    },
    {
        "en": "I'm lost. Can you help me get to this address?",
        "es": "Estoy perdido/a. ¿Me puede ayudar a llegar a esta dirección?",
        "pt": "Estou perdido/a. Pode ajudar-me a chegar a esta morada?",
        "fr": "Je suis perdu(e). Pouvez-vous m'aider à aller à cette adresse ?",
        "ja": "道に迷いました。この住所への行き方を教えていただけますか？",
    },
]

# Emergency numbers that differ from 911.
EMERGENCY = {
    "lis": {"number": "112", "label": "Police, fire and ambulance"},
    "kyo": {"number": "110 / 119", "label": "Police / fire and ambulance"},
}

TIME_ZONES = {
    "mex": "Mexico City time",
    "sjo": "Costa Rica time",
    "sju": "Atlantic time",
    "lis": "Lisbon time",
    "kyo": "Japan time",
}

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


def reference():
    return {
        "holidays": HOLIDAYS,
        "destinations": DESTINATIONS,
        "airports": AIRPORTS,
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
