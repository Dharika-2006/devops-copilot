"""
backend/create_tables.py

One-time helper: creates any tables from db/orm_models.py that don't
already exist in the database (command_sessions, audit_logs). Safe to
re-run — it won't touch tables that already exist.

Run from the backend/ folder:
    python create_tables.py
"""
import asyncio
from db.postgres import engine, Base
from db.orm_models import CommandSession, AuditLog  # noqa: F401  (registers the models with Base)


async def main():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("Tables ensured: command_sessions, audit_logs")


if __name__ == "__main__":
    asyncio.run(main())
