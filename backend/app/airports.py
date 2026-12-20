"""A bundled list of major airports, used to search for airports when no Duffel
key is set (and to estimate sample flight prices by distance).

Each entry: (IATA code, city, airport name, country code, latitude, longitude).
With a Duffel key, airport search also covers every airport Duffel knows.
"""
from typing import List, Optional

_AIRPORTS = [
    # United States
    ("ATL", "Atlanta", "Hartsfield-Jackson Atlanta International", "US", 33.64, -84.43),
    ("AUS", "Austin", "Austin-Bergstrom International", "US", 30.19, -97.67),
    ("BDL", "Hartford", "Bradley International", "US", 41.94, -72.68),
    ("BNA", "Nashville", "Nashville International", "US", 36.12, -86.68),
    ("BOS", "Boston", "Logan International", "US", 42.36, -71.01),
    ("BUF", "Buffalo", "Buffalo Niagara International", "US", 42.94, -78.73),
    ("BWI", "Baltimore", "Baltimore/Washington International", "US", 39.18, -76.67),
    ("CHS", "Charleston", "Charleston International", "US", 32.90, -80.04),
    ("CLE", "Cleveland", "Cleveland Hopkins International", "US", 41.41, -81.85),
    ("CLT", "Charlotte", "Charlotte Douglas International", "US", 35.21, -80.94),
    ("CMH", "Columbus", "John Glenn Columbus International", "US", 40.00, -82.89),
    ("CVG", "Cincinnati", "Cincinnati/Northern Kentucky International", "US", 39.05, -84.67),
    ("DAL", "Dallas", "Dallas Love Field", "US", 32.85, -96.85),
    ("DCA", "Washington", "Ronald Reagan Washington National", "US", 38.85, -77.04),
    ("DEN", "Denver", "Denver International", "US", 39.86, -104.67),
    ("DFW", "Dallas", "Dallas/Fort Worth International", "US", 32.90, -97.04),
    ("DTW", "Detroit", "Detroit Metropolitan Wayne County", "US", 42.21, -83.35),
    ("EWR", "Newark", "Newark Liberty International", "US", 40.69, -74.17),
    ("FLL", "Fort Lauderdale", "Fort Lauderdale-Hollywood International", "US", 26.07, -80.15),
    ("HNL", "Honolulu", "Daniel K. Inouye International", "US", 21.32, -157.92),
    ("HOU", "Houston", "William P. Hobby", "US", 29.65, -95.28),
    ("IAD", "Washington", "Washington Dulles International", "US", 38.95, -77.46),
    ("IAH", "Houston", "George Bush Intercontinental", "US", 29.98, -95.34),
    ("IND", "Indianapolis", "Indianapolis International", "US", 39.72, -86.29),
    ("ISP", "Long Island", "Long Island MacArthur", "US", 40.80, -73.10),
    ("JAX", "Jacksonville", "Jacksonville International", "US", 30.49, -81.69),
    ("JFK", "New York", "John F. Kennedy International", "US", 40.64, -73.78),
    ("LAS", "Las Vegas", "Harry Reid International", "US", 36.08, -115.15),
    ("LAX", "Los Angeles", "Los Angeles International", "US", 33.94, -118.41),
    ("LGA", "New York", "LaGuardia", "US", 40.78, -73.87),
    ("MCI", "Kansas City", "Kansas City International", "US", 39.30, -94.71),
    ("MCO", "Orlando", "Orlando International", "US", 28.43, -81.31),
    ("MDW", "Chicago", "Chicago Midway International", "US", 41.79, -87.75),
    ("MIA", "Miami", "Miami International", "US", 25.79, -80.29),
    ("MSP", "Minneapolis", "Minneapolis-Saint Paul International", "US", 44.88, -93.22),
    ("MSY", "New Orleans", "Louis Armstrong New Orleans International", "US", 29.99, -90.26),
    ("OAK", "Oakland", "Oakland International", "US", 37.72, -122.22),
    ("OGG", "Maui", "Kahului", "US", 20.90, -156.43),
    ("ORD", "Chicago", "O'Hare International", "US", 41.98, -87.90),
    ("PDX", "Portland, Oregon", "Portland International", "US", 45.59, -122.60),
    ("PHL", "Philadelphia", "Philadelphia International", "US", 39.87, -75.24),
    ("PHX", "Phoenix", "Phoenix Sky Harbor International", "US", 33.43, -112.01),
    ("PIT", "Pittsburgh", "Pittsburgh International", "US", 40.49, -80.23),
    ("PVD", "Providence", "Rhode Island T. F. Green International", "US", 41.73, -71.43),
    ("PWM", "Portland, Maine", "Portland International Jetport", "US", 43.65, -70.31),
    ("RDU", "Raleigh-Durham", "Raleigh-Durham International", "US", 35.88, -78.79),
    ("RIC", "Richmond", "Richmond International", "US", 37.51, -77.32),
    ("SAN", "San Diego", "San Diego International", "US", 32.73, -117.19),
    ("SAT", "San Antonio", "San Antonio International", "US", 29.53, -98.47),
    ("SAV", "Savannah", "Savannah/Hilton Head International", "US", 32.13, -81.20),
    ("SEA", "Seattle", "Seattle-Tacoma International", "US", 47.45, -122.31),
    ("SFO", "San Francisco", "San Francisco International", "US", 37.62, -122.38),
    ("SJC", "San Jose", "San Jose Mineta International", "US", 37.36, -121.93),
    ("SJU", "San Juan", "Luis Muñoz Marín International", "PR", 18.44, -66.00),
    ("SLC", "Salt Lake City", "Salt Lake City International", "US", 40.79, -111.98),
    ("SMF", "Sacramento", "Sacramento International", "US", 38.70, -121.59),
    ("STL", "St. Louis", "St. Louis Lambert International", "US", 38.75, -90.37),
    ("SYR", "Syracuse", "Syracuse Hancock International", "US", 43.11, -76.11),
    ("TPA", "Tampa", "Tampa International", "US", 27.98, -82.53),
    # Canada
    ("YUL", "Montréal", "Montréal-Trudeau International", "CA", 45.47, -73.74),
    ("YVR", "Vancouver", "Vancouver International", "CA", 49.19, -123.18),
    ("YYZ", "Toronto", "Toronto Pearson International", "CA", 43.68, -79.63),
    ("YYC", "Calgary", "Calgary International", "CA", 51.13, -114.01),
    # Mexico, Central America and the Caribbean
    ("CUN", "Cancún", "Cancún International", "MX", 21.04, -86.87),
    ("MEX", "Mexico City", "Mexico City International", "MX", 19.44, -99.07),
    ("SJD", "Los Cabos", "Los Cabos International", "MX", 23.15, -109.72),
    ("PVR", "Puerto Vallarta", "Puerto Vallarta International", "MX", 20.68, -105.25),
    ("SJO", "San José", "Juan Santamaría International", "CR", 9.99, -84.20),
    ("LIR", "Liberia", "Daniel Oduber Quirós International", "CR", 10.59, -85.54),
    ("PUJ", "Punta Cana", "Punta Cana International", "DO", 18.57, -68.36),
    ("NAS", "Nassau", "Lynden Pindling International", "BS", 25.04, -77.47),
    ("MBJ", "Montego Bay", "Sangster International", "JM", 18.50, -77.91),
    ("AUA", "Aruba", "Queen Beatrix International", "AW", 12.50, -70.02),
    # South America
    ("BOG", "Bogotá", "El Dorado International", "CO", 4.70, -74.15),
    ("CTG", "Cartagena", "Rafael Núñez International", "CO", 10.44, -75.51),
    ("LIM", "Lima", "Jorge Chávez International", "PE", -12.02, -77.11),
    ("EZE", "Buenos Aires", "Ministro Pistarini International", "AR", -34.82, -58.54),
    ("GRU", "São Paulo", "São Paulo/Guarulhos International", "BR", -23.43, -46.47),
    ("GIG", "Rio de Janeiro", "Rio de Janeiro/Galeão International", "BR", -22.81, -43.25),
    # Europe
    ("AMS", "Amsterdam", "Amsterdam Schiphol", "NL", 52.31, 4.76),
    ("ATH", "Athens", "Athens International", "GR", 37.94, 23.94),
    ("BCN", "Barcelona", "Barcelona-El Prat", "ES", 41.30, 2.08),
    ("BER", "Berlin", "Berlin Brandenburg", "DE", 52.37, 13.50),
    ("CDG", "Paris", "Paris Charles de Gaulle", "FR", 49.01, 2.55),
    ("CPH", "Copenhagen", "Copenhagen Airport", "DK", 55.62, 12.65),
    ("DUB", "Dublin", "Dublin Airport", "IE", 53.43, -6.25),
    ("EDI", "Edinburgh", "Edinburgh Airport", "GB", 55.95, -3.37),
    ("FCO", "Rome", "Rome Fiumicino", "IT", 41.80, 12.25),
    ("FRA", "Frankfurt", "Frankfurt Airport", "DE", 50.04, 8.56),
    ("IST", "Istanbul", "Istanbul Airport", "TR", 41.26, 28.74),
    ("KEF", "Reykjavík", "Keflavík International", "IS", 63.99, -22.62),
    ("LHR", "London", "London Heathrow", "GB", 51.47, -0.45),
    ("LGW", "London", "London Gatwick", "GB", 51.15, -0.19),
    ("LIS", "Lisbon", "Humberto Delgado (Lisbon)", "PT", 38.77, -9.13),
    ("MAD", "Madrid", "Adolfo Suárez Madrid-Barajas", "ES", 40.47, -3.56),
    ("MUC", "Munich", "Munich Airport", "DE", 48.35, 11.79),
    ("MXP", "Milan", "Milan Malpensa", "IT", 45.63, 8.72),
    ("OPO", "Porto", "Francisco Sá Carneiro (Porto)", "PT", 41.24, -8.68),
    ("PRG", "Prague", "Václav Havel Airport Prague", "CZ", 50.10, 14.26),
    ("VCE", "Venice", "Venice Marco Polo", "IT", 45.51, 12.35),
    ("VIE", "Vienna", "Vienna International", "AT", 48.11, 16.57),
    ("ZRH", "Zurich", "Zurich Airport", "CH", 47.46, 8.55),
    # Asia, Middle East and Oceania
    ("BKK", "Bangkok", "Suvarnabhumi", "TH", 13.69, 100.75),
    ("DXB", "Dubai", "Dubai International", "AE", 25.25, 55.36),
    ("HKG", "Hong Kong", "Hong Kong International", "HK", 22.31, 113.91),
    ("HND", "Tokyo", "Tokyo Haneda", "JP", 35.55, 139.78),
    ("NRT", "Tokyo", "Tokyo Narita", "JP", 35.77, 140.39),
    ("ICN", "Seoul", "Incheon International", "KR", 37.46, 126.44),
    ("KIX", "Osaka / Kyoto", "Kansai International", "JP", 34.43, 135.24),
    ("SIN", "Singapore", "Singapore Changi", "SG", 1.36, 103.99),
    ("TPE", "Taipei", "Taiwan Taoyuan International", "TW", 25.08, 121.23),
    ("DPS", "Bali", "Ngurah Rai International", "ID", -8.75, 115.17),
    ("SYD", "Sydney", "Sydney Kingsford Smith", "AU", -33.94, 151.18),
    ("MEL", "Melbourne", "Melbourne Airport", "AU", -37.67, 144.84),
    ("AKL", "Auckland", "Auckland Airport", "NZ", -37.01, 174.79),
    # Africa
    ("CPT", "Cape Town", "Cape Town International", "ZA", -33.97, 18.60),
    ("RAK", "Marrakech", "Marrakesh Menara", "MA", 31.61, -8.04),
    ("CAI", "Cairo", "Cairo International", "EG", 30.12, 31.41),
]

AIRPORTS = [
    {"code": c, "city": city, "name": name, "country": country, "lat": lat, "lon": lon}
    for (c, city, name, country, lat, lon) in _AIRPORTS
]
BY_CODE = {a["code"]: a for a in AIRPORTS}


def find(code: str) -> Optional[dict]:
    return BY_CODE.get(code.upper())


def search(query: str, limit: int = 8) -> List[dict]:
    """Matches by code first, then city, then airport name."""
    q = query.strip().lower()
    if not q:
        return []
    scored = []
    for a in AIRPORTS:
        code, city, name = a["code"].lower(), a["city"].lower(), a["name"].lower()
        if code == q:
            rank = 0
        elif city.startswith(q):
            rank = 1
        elif code.startswith(q):
            rank = 2
        elif q in city or q in name:
            rank = 3
        else:
            continue
        scored.append((rank, a["city"], a))
    scored.sort(key=lambda x: (x[0], x[1]))
    return [a for _, _, a in scored[:limit]]


def distance_miles(a: dict, b: dict) -> float:
    """Great-circle distance between two airports with lat/lon."""
    from math import asin, cos, radians, sin, sqrt

    lat1, lon1, lat2, lon2 = map(radians, (a["lat"], a["lon"], b["lat"], b["lon"]))
    h = sin((lat2 - lat1) / 2) ** 2 + cos(lat1) * cos(lat2) * sin((lon2 - lon1) / 2) ** 2
    return 3958.8 * 2 * asin(sqrt(h))


def estimate_fare(origin: str, destination: str) -> int:
    """A rough sample round-trip fare from distance. Real prices come from Duffel."""
    a, b = find(origin), find(destination)
    if not a or not b:
        return 350
    return int(round((100 + 0.13 * distance_miles(a, b)) / 10.0) * 10)
