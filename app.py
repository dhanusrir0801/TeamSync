import sqlite3
from flask import Flask, jsonify, render_template, request
from database import fetch_all_members, init_db, update_member_availability

app = Flask(__name__)

# Initialize SQLite database and seed sample members on startup
init_db()


def parse_boolean_availability(payload):
    """
    Validate and extract a boolean 'available' field from a JSON body.
    Accepts true/false booleans (and rejects integers like 1/0 or strings to keep API strict).
    """
    if not isinstance(payload, dict) or "available" not in payload:
        return None, "Request JSON must include an 'available' boolean field."

    value = payload["available"]
    if isinstance(value, bool):
        return value, None

    return None, "Field 'available' must be a boolean (true or false)."


@app.route("/", methods=["GET"])
def index():
    """Render the main TeamSync dashboard page."""
    return render_template("index.html")


@app.route("/members", methods=["GET"])
def get_members():
    """Return all team members and their current availability status as JSON."""
    try:
        members = fetch_all_members()
        return jsonify({"members": members, "count": len(members)}), 200
    except sqlite3.Error as exc:
        return (
            jsonify({"error": "Failed to fetch team members from database.", "details": str(exc)}),
            500,
        )


@app.route("/members/<int:member_id>", methods=["PATCH"])
def patch_member_availability(member_id):
    """Update a member's availability status in SQLite and return the updated record."""
    if member_id <= 0:
        return jsonify({"error": "Member ID must be a positive integer."}), 400

    if not request.is_json:
        return jsonify({"error": "Content-Type must be application/json."}), 400

    payload = request.get_json(silent=True)
    available_bool, validation_error = parse_boolean_availability(payload)
    if validation_error:
        return jsonify({"error": validation_error}), 400

    try:
        updated_member = update_member_availability(member_id, available_bool)
        if updated_member is None:
            return jsonify({"error": f"Team member with id {member_id} not found."}), 404

        return jsonify({"member": updated_member}), 200
    except sqlite3.Error as exc:
        return (
            jsonify({"error": "Database error while updating availability.", "details": str(exc)}),
            500,
        )


if __name__ == "__main__":
    app.run(debug=True, port=5003)