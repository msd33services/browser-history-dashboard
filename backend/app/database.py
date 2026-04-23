import psycopg2
import os
from psycopg2.extras import RealDictCursor

# Use environment variables for production, fallback to local dev defaults
DB_CONFIG = {
    "host": os.environ.get("DB_HOST", "localhost"),
    "dbname": os.environ.get("DB_NAME", "students_browser_history"),
    "user": os.environ.get("DB_USER", "postgres"),
    "password": os.environ.get("DB_PASSWORD", "root"),
    "port": int(os.environ.get("DB_PORT", 5432))
}

def get_connection():
    """Create and return a PostgreSQL connection."""
    conn = psycopg2.connect(
        host=DB_CONFIG["host"],
        dbname=DB_CONFIG["dbname"],
        user=DB_CONFIG["user"],
        password=DB_CONFIG["password"],
        port=DB_CONFIG["port"]
    )
    return conn