#!/usr/bin/env python3
"""
Run on the home machine to generate a pairing code for the panel.
Usage: python pair.py
"""
import asyncio
import sys

sys.path.insert(0, ".")

from app.config import settings
from app.database import AsyncSessionLocal
from app.auth import create_pairing_code


async def main() -> None:
    async with AsyncSessionLocal() as db:
        code = await create_pairing_code(db)
    print(f"\n  SmashPanel pairing code: {code}")
    print(f"  (expires in {settings.pairing_code_ttl_minutes} minutes)\n")
    print("  Enter this code in the panel Settings → Pairing Code field.\n")


if __name__ == "__main__":
    asyncio.run(main())
