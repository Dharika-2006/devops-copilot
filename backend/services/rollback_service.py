"""
backend/services/rollback_service.py

Executes the rollback action once monitor_agent decides the error rate
has crossed the line. For the Phase 3 chaos test, "rollback" means
restoring demo-app to a healthy state via its /fix endpoint (the
counterpart to the /break endpoint T1 wired up).

rollback_deployment() is left as a real extension point for rolling
back an actual Kubernetes Deployment (via services/k8s_client.py) once
you're ready to wire the monitor to a live cluster instead of demo-app —
it's not needed for the chaos-test demo, so it's not implemented yet.
"""
import httpx
from config import settings
from observability.logging_config import get_logger

logger = get_logger("rollback_service")


class RollbackService:
    def __init__(self, demo_app_url: str = None):
        self.demo_app_url = demo_app_url or settings.demo_app_url

    async def rollback_demo_app(self) -> dict:
        """Chaos-test rollback: hits demo-app's /fix endpoint."""
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(f"{self.demo_app_url}/fix")
            resp.raise_for_status()
            result = resp.json()

        logger.info("rollback_executed", target="demo-app", result=result)
        return result

    async def rollback_deployment(self, name: str, namespace: str = "default") -> dict:
        """
        Extension point for a real k8s rollback. Not implemented — the
        Phase 3 chaos test targets demo-app, not a live deployment.
        """
        raise NotImplementedError(
            "rollback_deployment is a stub for future real-cluster use; "
            "the Phase 3 demo path is rollback_demo_app()."
        )


rollback_service = RollbackService()