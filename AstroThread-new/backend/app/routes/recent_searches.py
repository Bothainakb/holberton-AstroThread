import psycopg
from flask import Blueprint, current_app, jsonify, request, session

from app.db import get_connection
from app.routes.auth import error, login_required
from app.services import recent_search_service

recent_searches_bp = Blueprint("recent_searches", __name__)

MAX_QUERY_LENGTH = 100


def clean(value):
    return " ".join(value.split()) if isinstance(value, str) else ""


def run(change, failure_message):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                user_id = session["user_id"]
                if change:
                    change(cur, user_id)
                searches = recent_search_service.get_searches(cur, user_id)
    except psycopg.Error:
        current_app.logger.exception(failure_message)
        return error("Unable to update your recent searches right now. Please try again.", 500)

    return jsonify({"searches": searches})


@recent_searches_bp.get("/api/recent-searches")
@login_required
def get_recent_searches():
    return run(None, "Loading recent searches failed")


@recent_searches_bp.post("/api/recent-searches")
@login_required
def add_recent_search():
    data = request.get_json(silent=True) or {}
    query = clean(data.get("query"))
    if not query or len(query) > MAX_QUERY_LENGTH:
        return error(f"A search needs 1 to {MAX_QUERY_LENGTH} characters.", 400)

    return run(
        lambda cur, user_id: recent_search_service.add_search(cur, user_id, query),
        "Saving a recent search failed",
    )


@recent_searches_bp.delete("/api/recent-searches/<path:query>")
@login_required
def remove_recent_search(query):
    query = clean(query)
    if not query:
        return error("Choose a search to remove.", 400)

    return run(
        lambda cur, user_id: recent_search_service.remove_search(cur, user_id, query),
        "Removing a recent search failed",
    )


@recent_searches_bp.delete("/api/recent-searches")
@login_required
def clear_recent_searches():
    return run(recent_search_service.clear_searches, "Clearing recent searches failed")