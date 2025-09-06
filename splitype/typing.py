from flask import (
    Blueprint, flash, g, redirect, render_template, request, url_for, jsonify
)
from werkzeug.exceptions import abort

from splitype.auth import login_required
from splitype.db import get_db

bp = Blueprint('typing', __name__)

@bp.route('/')
def index():
    return render_template('typing/index.html')

@bp.route('/stats', methods=('POST',))
@login_required
def stats():
    body = request.get_json()
    stats = body['stats']

    print(dict(g.user))
    print(g.user["username"])

    if not isinstance(stats, list):
        return jsonify({"error": "Field stats must be an array"}), 400

    try:
        db = get_db()
        cur = db.cursor()

        values = [
            (
                g.user["id"],
                row["case_id"],
                row["char_index"],
                row["target"],
                row["typed"],
                row["half"],
                row["typed_at"],
                row["correct"]
            )
            for row in stats
        ]

        cur.executemany("""
            INSERT INTO typing_characters
            (user_id, case_id, char_index, target, typed, half, typed_at, correct)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, values)

        db.commit()
        return jsonify({"inserted": len(values)}), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    