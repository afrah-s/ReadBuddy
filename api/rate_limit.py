import ipaddress
import threading
import time
from collections import deque

from fastapi import HTTPException, Request


def _parse_valid_ip(raw: str) -> str | None:
    candidate = raw.strip()
    if not candidate:
        return None
    try:
        return str(ipaddress.ip_address(candidate))
    except ValueError:
        return None


def get_client_ip(
    request: Request,
    *,
    trust_proxy_headers: bool,
    trusted_proxy_hops: int = 1,
) -> str:
    """Resolve client IP safely behind Render's Cloudflare-backed proxy.

    When trust_proxy_headers is False (local dev), uses request.client.host directly.
    When trust_proxy_headers is True (Render):
      1. Prefer edge-set single-value headers (`True-Client-IP`, then `CF-Connecting-IP`).
      2. Otherwise parse `X-Forwarded-For` from the RIGHT using `trusted_proxy_hops`,
         so a client cannot spoof the leftmost entry to evade per-IP rate limits.
    """
    fallback = request.client.host if request.client and request.client.host else "unknown"
    if not trust_proxy_headers:
        return _parse_valid_ip(fallback) or fallback

    for header in ("true-client-ip", "cf-connecting-ip"):
        value = request.headers.get(header, "")
        parsed = _parse_valid_ip(value)
        if parsed is not None:
            return parsed

    xff = request.headers.get("x-forwarded-for", "")
    if xff:
        ips = [ip for part in xff.split(",") if (ip := _parse_valid_ip(part)) is not None]
        if ips:
            hops = max(1, trusted_proxy_hops)
            idx = max(0, len(ips) - hops)
            return ips[idx]

    return _parse_valid_ip(fallback) or fallback


class SlidingWindowRateLimiter:
    """Thread-safe in-memory per-IP + global sliding-window rate limiter.

    Note: In-memory state is scoped to a single Render worker/instance.
    """

    def __init__(
        self,
        *,
        window_seconds: int = 60,
        cleanup_interval_seconds: int = 120,
    ) -> None:
        self.window_seconds = max(1, window_seconds)
        self._cleanup_interval = max(10, cleanup_interval_seconds)
        self._last_cleanup = time.monotonic()
        self._lock = threading.Lock()
        self._ip_buckets: dict[tuple[str, str], deque[float]] = {}
        self._global_buckets: dict[str, deque[float]] = {}

    def _prune_deque(self, bucket: deque[float], cutoff: float) -> None:
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()

    def _maybe_cleanup(self, now: float, cutoff: float) -> None:
        if now - self._last_cleanup < self._cleanup_interval:
            return
        self._last_cleanup = now

        empty_ip_keys = []
        for key, bucket in self._ip_buckets.items():
            self._prune_deque(bucket, cutoff)
            if not bucket:
                empty_ip_keys.append(key)
        for key in empty_ip_keys:
            del self._ip_buckets[key]

        empty_global_keys = []
        for key, bucket in self._global_buckets.items():
            self._prune_deque(bucket, cutoff)
            if not bucket:
                empty_global_keys.append(key)
        for key in empty_global_keys:
            del self._global_buckets[key]

    def _retry_after_seconds(self, bucket: deque[float], now: float) -> int:
        if not bucket:
            return self.window_seconds
        wait = (bucket[0] + self.window_seconds) - now
        return max(1, int(wait) + (1 if wait % 1 > 0 else 0))

    def check(
        self,
        *,
        endpoint: str,
        client_ip: str,
        per_ip_limit: int,
        global_limit: int,
    ) -> int | None:
        """Record a request if allowed. Returns retry_after seconds if blocked, else None."""
        now = time.monotonic()
        cutoff = now - self.window_seconds

        with self._lock:
            self._maybe_cleanup(now, cutoff)

            ip_key = (endpoint, client_ip)
            ip_bucket = self._ip_buckets.setdefault(ip_key, deque())
            self._prune_deque(ip_bucket, cutoff)

            global_bucket = self._global_buckets.setdefault(endpoint, deque())
            self._prune_deque(global_bucket, cutoff)

            if per_ip_limit > 0 and len(ip_bucket) >= per_ip_limit:
                return self._retry_after_seconds(ip_bucket, now)

            if global_limit > 0 and len(global_bucket) >= global_limit:
                return self._retry_after_seconds(global_bucket, now)

            ip_bucket.append(now)
            global_bucket.append(now)
            return None


def make_rate_limit_dependency(
    *,
    limiter: SlidingWindowRateLimiter,
    endpoint: str,
    per_ip_limit: int,
    global_limit: int,
    trust_proxy_headers: bool,
    trusted_proxy_hops: int,
):
    """Build a FastAPI dependency that rejects over-limit requests with HTTP 429."""

    def _enforce(request: Request) -> None:
        client_ip = get_client_ip(
            request,
            trust_proxy_headers=trust_proxy_headers,
            trusted_proxy_hops=trusted_proxy_hops,
        )
        retry_after = limiter.check(
            endpoint=endpoint,
            client_ip=client_ip,
            per_ip_limit=per_ip_limit,
            global_limit=global_limit,
        )
        if retry_after is not None:
            raise HTTPException(
                status_code=429,
                detail=(
                    f"Too many requests. Please wait {retry_after} "
                    f"{'second' if retry_after == 1 else 'seconds'} and try again."
                ),
                headers={"Retry-After": str(retry_after)},
            )

    return _enforce
