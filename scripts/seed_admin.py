#!/usr/bin/env python3
"""
CodeReview Arena - Admin Migration & Encrypted Credential Seeder
Applies scripts/migration_v3_admin.sql and seeds a single PBKDF2-SHA256 hashed
admin credential from local .env (ADMIN_USERNAME, ADMIN_PASSWORD).
Never logs or prints plaintext credentials.
"""

import hashlib
import hmac
import os
from pathlib import Path

from setup_database import (
    install_driver_if_needed,
    parse_env_file,
    get_connection_urls,
    connect_to_database,
)

SCRIPTS_DIR = Path(__file__).resolve().parent
PBKDF2_ITERATIONS = 100_000  # Max supported by Cloudflare Workers Web Crypto API
DEFAULT_GITHUB_ADMIN = "davidkorenblit"


def hash_password(password: str, salt_hex: str | None = None, iterations: int = PBKDF2_ITERATIONS) -> tuple[str, str]:
    """Derives a 32-byte PBKDF2-HMAC-SHA256 hash and returns (hash_hex, salt_hex)."""
    if not password or len(password) < 4:
        raise ValueError("ADMIN_PASSWORD must be at least 4 characters.")
    if salt_hex is None:
        salt_bytes = os.urandom(16)
        salt_hex = salt_bytes.hex()
    else:
        salt_bytes = bytes.fromhex(salt_hex)

    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt_bytes, iterations, dklen=32)
    return dk.hex(), salt_hex


def verify_password(password: str, stored_hash_hex: str, salt_hex: str, iterations: int = PBKDF2_ITERATIONS) -> bool:
    """Constant-time verification of a password against stored PBKDF2 hash."""
    computed_hex, _ = hash_password(password, salt_hex=salt_hex, iterations=iterations)
    return hmac.compare_digest(computed_hex, stored_hash_hex)


def apply_and_seed():
    install_driver_if_needed()
    config = parse_env_file()

    admin_username = (config.get("ADMIN_USERNAME") or "").strip()
    admin_password = config.get("ADMIN_PASSWORD") or ""
    github_username = (config.get("ADMIN_GITHUB_USERNAME") or DEFAULT_GITHUB_ADMIN).strip()

    if not admin_username or not admin_password:
        raise ValueError("Missing ADMIN_USERNAME or ADMIN_PASSWORD in .env")

    password_hash, salt_hex = hash_password(admin_password)

    conn = connect_to_database(get_connection_urls(config))
    try:
        migration_sql = (SCRIPTS_DIR / "migration_v3_admin.sql").read_text(encoding="utf-8")
        with conn.cursor() as cur:
            cur.execute(migration_sql)
            cur.execute(
                """
                INSERT INTO public.admin_credentials (
                    id, github_username, admin_username, password_hash, salt, iterations, updated_at
                ) VALUES (
                    1, %s, %s, %s, %s, %s, now()
                )
                ON CONFLICT (id) DO UPDATE SET
                    github_username = EXCLUDED.github_username,
                    admin_username = EXCLUDED.admin_username,
                    password_hash = EXCLUDED.password_hash,
                    salt = EXCLUDED.salt,
                    iterations = EXCLUDED.iterations,
                    updated_at = now();
                """,
                (github_username, admin_username, password_hash, salt_hex, PBKDF2_ITERATIONS),
            )

            # Verify tables, RLS status, and single admin row without printing secrets
            cur.execute("""
                SELECT relname, relrowsecurity
                FROM pg_class
                WHERE relname IN ('admin_credentials', 'analytics_events')
                ORDER BY relname;
            """)
            rls_rows = cur.fetchall()

            cur.execute("SELECT count(*), iterations, length(password_hash), length(salt) FROM public.admin_credentials GROUP BY iterations, length(password_hash), length(salt);")
            admin_check = cur.fetchall()

        print("[+] Migration v3 (admin_credentials + analytics_events) applied successfully.")
        print(f"[+] RLS enabled status: {rls_rows}")
        print(f"[+] Admin credential row verified (count, iterations, hash_len, salt_len): {admin_check}")
    finally:
        conn.close()


if __name__ == "__main__":
    apply_and_seed()
