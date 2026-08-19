from flask import Blueprint, request, jsonify
from app.models import Voucher
from app import db
from flask_jwt_extended import jwt_required, get_jwt
from app.utils import role_required

bp = Blueprint("vouchers", __name__, url_prefix="/api/vouchers")
bp.strict_slashes = False  # Deaktiviert Weiterleitungen basierend auf abschließenden Slashes

# Utility-Funktion: Rollenüberprüfung erweitern
def has_access(required_roles):
    claims = get_jwt()
    user_role = claims.get("role")
    return user_role in required_roles

# Voucher erstellen
@bp.route("/", methods=["POST"])
@jwt_required()
def create_voucher():
    # Rollenüberprüfung: Nur Admin und Restaurant-User erlaubt
    if not has_access(["restaurant_user", "admin"]):
        return jsonify({"message": "Access forbidden!"}), 403

    data = request.get_json()
    title = data.get("title")
    description = data.get("description")

    try:
        discount = int(data.get("discount"))  # Umwandlung in Integer
    except (ValueError, TypeError):
        return jsonify({"message": "Invalid discount value. Must be an integer between 0 and 100."}), 400

    # Validierung der Eingabedaten
    if not title or not description or discount < 0 or discount > 100:
        return jsonify({
            "message": "Invalid input data: Title, description, and discount (0-100) are required!"
        }), 400

    claims = get_jwt()
    user_id = claims.get("sub")
    print(f"Benutzerrolle: {claims.get('role')}, Benutzer-ID: {user_id}")  # Debugging

    # Neuen Voucher erstellen
    new_voucher = Voucher(
        title=title,
        description=description,
        discount=discount,
        created_by=user_id
    )
    db.session.add(new_voucher)
    db.session.commit()

    return jsonify({
        "message": "Voucher created successfully!",
        "voucher": {
            "id": new_voucher.id,
            "title": new_voucher.title,
            "description": new_voucher.description,
            "discount": new_voucher.discount,
            "created_by": new_voucher.created_by
        }
    }), 201

# Alle Vouchers abrufen
@bp.route("/", methods=["GET"])
@jwt_required()
def get_vouchers():
    # Rollenüberprüfung: Nur Admin und Restaurant-User erlaubt
    if not has_access(["restaurant_user", "admin"]):
        return jsonify({"message": "Access forbidden!"}), 403

    filter_query = request.args.get("filter", "")
    page = int(request.args.get("page", 1))
    per_page = int(request.args.get("per_page", 10))

    # Debugging
    claims = get_jwt()
    print(f"Benutzerrolle: {claims.get('role')}, Benutzer-ID: {claims.get('sub')}")  # Debugging

    query = Voucher.query

    # Filter anwenden
    if filter_query:
        query = query.filter(
            Voucher.title.ilike(f"%{filter_query}%") |
            Voucher.description.ilike(f"%{filter_query}%")
        )

    # Pagination
    try:
        paginated_vouchers = query.paginate(page=page, per_page=per_page)
    except Exception as e:
        print(f"Pagination error: {e}")  # Debugging
        return jsonify({"message": f"Pagination error: {str(e)}"}), 400

    result = {
        "total": paginated_vouchers.total,
        "page": paginated_vouchers.page,
        "pages": paginated_vouchers.pages,
        "per_page": paginated_vouchers.per_page,
        "vouchers": [
            {
                "id": v.id,
                "title": v.title,
                "description": v.description,
                "discount": v.discount,
                "created_by": v.created_by,
            }
            for v in paginated_vouchers.items
        ],
    }
    return jsonify(result), 200

# Voucher aktualisieren
@bp.route("/<int:voucher_id>", methods=["PUT"])
@jwt_required()
def update_voucher(voucher_id):
    claims = get_jwt()
    user_role = claims.get("role")
    user_id = claims.get("sub")

    if user_role not in ["admin", "restaurant_user"]:
        return jsonify({"message": "Access forbidden!"}), 403

    data = request.get_json()
    title = data.get("title")
    description = data.get("description")
    try:
        discount = int(data.get("discount"))
    except (ValueError, TypeError):
        return jsonify({"message": "Invalid discount value. Must be an integer between 0 and 100."}), 400

    if not title or not description or discount < 0 or discount > 100:
        return jsonify({"message": "Invalid input data."}), 400

    voucher = Voucher.query.get(voucher_id)
    if not voucher:
        return jsonify({"message": "Voucher not found."}), 404

    if user_role == "restaurant_user" and voucher.created_by != int(user_id):
        return jsonify({"message": "You can only update your own vouchers."}), 403

    voucher.title = title
    voucher.description = description
    voucher.discount = discount
    db.session.commit()

    return jsonify({"message": "Voucher updated successfully."}), 200

# Voucher löschen
@bp.route("/<int:voucher_id>", methods=["DELETE"])
@jwt_required()
def delete_voucher(voucher_id):
    claims = get_jwt()
    user_role = claims.get("role")
    user_id = claims.get("sub")

    if user_role not in ["admin", "restaurant_user"]:
        return jsonify({"message": "Access forbidden!"}), 403

    voucher = Voucher.query.get(voucher_id)
    if not voucher:
        return jsonify({"message": "Voucher not found."}), 404

    if user_role == "restaurant_user" and voucher.created_by != int(user_id):
        return jsonify({"message": "You can only delete your own vouchers."}), 403

    db.session.delete(voucher)
    db.session.commit()

    return jsonify({"message": "Voucher deleted successfully."}), 200
