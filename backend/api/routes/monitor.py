"""
backend/api/routes/monitor.py

Exposes monitor_agent over HTTP, same pattern as health.py and commands.py.
Gets registered in main.py under the /api prefix.
"""
import asyncio
from fastapi import APIRouter
from agents.monitor_agent import monitor_agent

router = APIRouter()
_task: asyncio.Task | None = None


@router.post("/monitor/start")
async def start_monitor():
    global _task
    if _task is None or _task.done():
        _task = asyncio.create_task(monitor_agent.poll_loop())
        return {"status": "started"}
    return {"status": "already_running"}


@router.post("/monitor/stop")
async def stop_monitor():
    monitor_agent.stop()
    return {"status": "stopping"}


@router.get("/monitor/status")
async def monitor_status():
    return {
        "running": monitor_agent.running,
        "last_status": monitor_agent.last_status,
        "last_error_rate": monitor_agent.last_error_rate,
    }


@router.post("/monitor/check")
async def check_now():
    """Trigger a single check immediately — handy for the chaos-test demo."""
    return await monitor_agent.check_once()