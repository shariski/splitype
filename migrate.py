import sqlite3
import os

DB_PATH = os.environ.get('DATABASE')  # your SQLite file
MIGRATIONS_PATH = "migrations"

def get_db():
    return sqlite3.connect(DB_PATH)

def run_migrations():
    conn = get_db()
    cursor = conn.cursor()

    # create table to track applied migrations
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT NOT NULL,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # check which migrations are already applied
    cursor.execute("SELECT filename FROM migrations")
    applied = {row[0] for row in cursor.fetchall()}

    # run new migrations
    for filename in sorted(os.listdir(MIGRATIONS_PATH)):
        if filename.endswith(".sql") and filename not in applied:
            with open(os.path.join(MIGRATIONS_PATH, filename), "r") as f:
                sql_script = f.read()
            cursor.executescript(sql_script)
            cursor.execute("INSERT INTO migrations (filename) VALUES (?)", (filename,))
            print(f"Applied {filename}")

    conn.commit()
    conn.close()

if __name__ == "__main__":
    run_migrations()
