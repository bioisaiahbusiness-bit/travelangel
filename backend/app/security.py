"""Protections for when the app is online: settings, rate limiting and security headers.

On your Mac nothing here gets in the way. Settings live in backend/.env:
- APP_ENV=production       turns off the /docs test pages and adds HTTPS-only headers.
- ALLOWED_ORIGINS=...      which web addresses may call the API from a browser.
- RATE_LIMIT_PER_MINUTE=.. how many API requests one network address may make per minute.
"""
import os
import time
from collections import defaultdict, deque

from fastapi import Request
from fastapi.responses import JSONResponse

from .db import BACKEND_DIR  # noqa: F401  (importing db loads backend/.env)

DEFAULT_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173"
DOCS_PATHS = ("/docs", "/redoc", "/openapi.json")


def is_production() -> bool:
    return os.getenv("APP_ENV", "").strip().lower() == "production"


def allowed_origins() -> list:
    raw = os.getenv("ALLOWED_ORIGINS", "").strip() or DEFAULT_ORIGINS
    return [o.strip().rstrip("/") for o in raw.split(",") if o.strip()]


def rate_limit_per_minute() -> int:
    return int(os.getenv("RATE_LIMIT_PER_MINUTE", "240"))


def client_address(request: Request) -> str:
    # Behind a hosting proxy, run uvicorn with --proxy-headers so this is the visitor's address.
    return request.client.host if request.client else "unknown"


# --- Rate limiting (kept in memory; resets when the backend restarts) ---
_hits = defaultdict(deque)
_last_sweep = [0.0]


def reset_rate_limits():
    _hits.clear()


def _too_many(address: str, now: float) -> bool:
    window = _hits[address]
    while window and now - window[0] >= 60:
        window.popleft()
    if len(window) >= rate_limit_per_minute():
        return True
    window.append(now)
    return False


def _sweep(now: float):
    """Forget addresses that have been quiet for a minute, so memory stays small."""
    if now - _last_sweep[0] < 60:
        return
    _last_sweep[0] = now
    for address in [a for a, w in _hits.items() if not w or now - w[-1] >= 60]:
        del _hits[address]


CSP = "; ".join([
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
])


async def protect(request: Request, call_next):
    """Runs on every request: rate limit the API, then add security headers."""
    path = request.url.path
    if path.startswith("/api/") and request.method != "OPTIONS":
        now = time.monotonic()
        _sweep(now)
        if _too_many(client_address(request), now):
            response = JSONResponse(
                {"detail": "Too many requests. Please wait a minute and try again."},
                status_code=429, headers={"Retry-After": "60"},
            )
        else:
            response = await call_next(request)
    else:
        response = await call_next(request)

    h = response.headers
    h.setdefault("X-Frame-Options", "DENY")  # No showing the app inside other sites (clickjacking).
    h.setdefault("X-Content-Type-Options", "nosniff")
    h.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    h.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()")
    h.setdefault("Cross-Origin-Opener-Policy", "same-origin")
    if not path.startswith(DOCS_PATHS):  # The /docs page loads its own scripts.
        h.setdefault("Content-Security-Policy", CSP)
    if is_production():
        h.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
    if path.startswith("/api/"):
        h.setdefault("Cache-Control", "no-store")  # Trip details aren't kept in shared caches.
    return response
