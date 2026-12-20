"""Trip disruption alerts (delays, cancellations, gate changes).

For now, alerts come from SampleAlertProvider: a pretend delay so the
pop-up can be designed and tested. A real flight-status service can plug
in later by writing another provider with the same get_alerts() method
and returning it from provider().
"""
import hashlib
from typing import List, Optional


class Trip:
    def __init__(self, origin: str, destination: str, depart_date: str, return_date: Optional[str],
                 outbound_flight: Optional[str] = None, return_flight: Optional[str] = None):
        self.origin = origin
        self.destination = destination
        self.depart_date = depart_date
        self.return_date = return_date
        # Flight numbers, when the traveler added a flight they booked. A real
        # flight-status provider would look these up.
        self.outbound_flight = outbound_flight
        self.return_flight = return_flight

    def key(self) -> str:
        return "|".join([self.origin, self.destination, self.depart_date, self.return_date or "",
                         self.outbound_flight or "", self.return_flight or ""])


class SampleAlertProvider:
    """Pretend alerts, clearly marked as samples."""

    name = "sample"

    def get_alerts(self, trip: Trip) -> List[dict]:
        alert_id = "sample-" + hashlib.sha256(trip.key().encode()).hexdigest()[:10]
        return [
            {
                "id": alert_id,
                "sample": True,
                "kind": "delay",
                "severity": "medium",
                "title": "Flight home delayed 3 hours",
                "message": f"Your flight {trip.return_flight + ' ' if trip.return_flight else ''}"
                           f"from {trip.destination} to {trip.origin} now leaves about 3 hours later. "
                           "2 plans are affected: your airport ride and hotel checkout.",
                "changes": [
                    "Airport ride at 4:40 PM → move to 7:40 PM",
                    "Hotel checkout 11 AM → ask for late checkout",
                ],
            }
        ]


def provider():
    # Later: return a real provider here when a flight-status key is set.
    return SampleAlertProvider()
