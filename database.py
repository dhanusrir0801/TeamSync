import os
import sqlite3

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "teamsync.db")

SAMPLE_MEMBERS = [
    ("Ananya Sharma", "Frontend Developer", 1),
    ("Rohan Verma", "Backend Developer", 1),
    ("Meera Nair", "UI/UX Designer", 1),
    ("Karthik Iyer", "Python Developer", 0),
    ("Priya Menon", "Data Analyst", 1),
    ("Arjun Kulkarni", "Project Manager", 1),
    ("Siddharth Rao", "Cloud Engineer", 0),
    ("Neha Kapoor", "QA Engineer", 1),
]


def get_db_connection():
    """Return a SQLite connection configured for row-by-column access."""
    conn = sqlite3.connect(DB_PATH, timeout=10.0)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """
    Create the 'members' table if it does not exist and insert the 8 sample
    team members only when the table is empty so restarts never duplicate rows.
    """
    conn = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS members (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                role TEXT NOT NULL,
                available INTEGER NOT NULL DEFAULT 1 CHECK (available IN (0, 1))
            )
            """
        )

        cursor.execute("SELECT COUNT(*) AS total FROM members")
        existing_count = cursor.fetchone()["total"]

        if existing_count == 0:
            cursor.executemany(
                "INSERT INTO members (name, role, available) VALUES (?, ?, ?)",
                SAMPLE_MEMBERS,
            )

        conn.commit()
    except sqlite3.Error as exc:
        print(f"[Database Error during init_db]: {exc}")
        raise
    finally:
        if conn:
            conn.close()


def fetch_all_members():
    """Retrieve all team members ordered by id ascending."""
    conn = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, role, available FROM members ORDER BY id ASC")
        rows = cursor.fetchall()
        return [
            {
                "id": row["id"],
                "name": row["name"],
                "role": row["role"],
                "available": bool(row["available"]),
            }
            for row in rows
        ]
    finally:
        if conn:
            conn.close()


def update_member_availability(member_id, available_bool):
    """
    Update a member's availability in SQLite using parameterized queries.
    Returns the updated member dict if found, or None if member_id does not exist.
    """
    db_value = 1 if available_bool else 0
    conn = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            "UPDATE members SET available = ? WHERE id = ?",
            (db_value, member_id),
        )
        conn.commit()

        if cursor.rowcount == 0:
            return None

        cursor.execute(
            "SELECT id, name, role, available FROM members WHERE id = ?",
            (member_id,),
        )
        row = cursor.fetchone()
        if not row:
            return None

        return {
            "id": row["id"],
            "name": row["name"],
            "role": row["role"],
            "available": bool(row["available"]),
        }
    finally:
        if conn:
            conn.close()