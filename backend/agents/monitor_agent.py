"""
backend/agents/monitor_agent.py

Watches the demo-app's error rate via Prometheus. When it crosses the
threshold, calls rollback_service, wraps the whole check in an
OpenTelemetry span (T3's tracer, so it shows up in Jaeger), and writes
an audit log entry (so it shows up in T4's Audit Log UI).

This is what backend/api/routes/monitor.py imports and drives.
"""
import asyncio
import uuid

from services.prometheus_client import prometheus_client
from services.rollback_service import rollback_service
from observability.tracing import get_tracer
from observability.logging_config import get_logger
from observability.audit_logger import write_audit_log
from db.postgres import AsyncSessionLocal
from config import settings

logger = get_logger("monitor_agent")
tracer = get_tracer("monitor_agent")


class MonitorAgent:
    def __init__(self):
        self.running = False
        self.last_status = "idle"
        self.last_error_rate = 0.0

    async def check_once(self, job: str = "demo-app") -> dict:
        """Single check-and-react cycle. Also callable directly for a manual demo trigger."""
        with tracer.start_as_current_span("monitor.check") as span:
            error_rate = await prometheus_client.get_error_rate(job)
            span.set_attribute("job", job)
            span.set_attribute("error_rate", error_rate)
            self.last_error_rate = error_rate

            if error_rate <= settings.monitor_error_rate_threshold:
                self.last_status = "healthy"
                return {"status": "healthy", "error_rate": error_rate}

            logger.warning(
                "error_rate_breach",
                job=job,
                error_rate=error_rate,
                threshold=settings.monitor_error_rate_threshold,
            )
            span.set_attribute("breach", True)

            with tracer.start_as_current_span("monitor.auto_rollback"):
                result = await rollback_service.rollback_demo_app()

            async with AsyncSessionLocal() as db:
                try:
                    await write_audit_log(
                        db=db,
                        session_id=uuid.uuid4(),
                        intent_json={
                            "job": job,
                            "error_rate": error_rate,
                            "action": "auto_rollback",
                            "result": result,
                        },
                        outcome="auto_rollback",
                    )
                except Exception as e:
                    # The rollback itself already happened above — a logging
                    # failure here shouldn't turn a successful rollback into
                    # a 500. Log it and keep going.
                    logger.error("audit_log_write_failed", error=str(e))

            self.last_status = "rolled_back"
            logger.info("auto_rollback_complete", job=job, result=result)
            return {"status": "rolled_back", "error_rate": error_rate, "result": result}

    async def poll_loop(self, job: str = "demo-app"):
        self.running = True
        while self.running:
            try:
                await self.check_once(job)
            except Exception as e:
                logger.error("monitor_check_failed", error=str(e))
            await asyncio.sleep(settings.monitor_poll_interval_seconds)

    def stop(self):
        self.running = False


monitor_agent = MonitorAgent()