"""
backend/services/prometheus_client.py

Thin async client around Prometheus's HTTP query API.
monitor_agent.py uses this to pull the error-rate metric it watches.

get_error_rate() computes a true ratio (errors / total requests), not a
raw rate*100 — a raw rate depends on how fast requests are arriving, so
it under-reports during light/manual traffic even at 100% error. Dividing
by total request rate makes it correct regardless of traffic volume.
"""
import math
import httpx
from config import settings


class PrometheusClient:
    def __init__(self, base_url: str = None):
        self.base_url = base_url or settings.prometheus_url

    async def query(self, promql: str) -> float | None:
        """Run an instant PromQL query, return the first scalar result or None."""
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(
                f"{self.base_url}/api/v1/query",
                params={"query": promql},
            )
            resp.raise_for_status()
            data = resp.json()

        result = data.get("data", {}).get("result", [])
        if not result:
            return None
        # instant vector result shape: [timestamp, "value_as_string"]
        return float(result[0]["value"][1])

    async def get_error_rate(self, job: str, window: str = "1m") -> float:
        """
        True error percentage for a job: (error requests) / (total requests) * 100.
        Robust regardless of how fast or slow requests are arriving \u2014 unlike a
        raw rate*100, which conflates request volume with error fraction.
        With zero traffic in the window, Prometheus returns NaN (0/0);
        that's treated as 0.0 (healthy, not enough data to judge).
        """
        promql = (
            f'100 * sum(rate(http_requests_total{{status="500", job="{job}"}}[{window}])) '
            f'/ sum(rate(http_requests_total{{job="{job}"}}[{window}]))'
        )
        value = await self.query(promql)
        if value is None or math.isnan(value):
            return 0.0
        return value


prometheus_client = PrometheusClient()