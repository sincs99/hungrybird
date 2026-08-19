from flask import Blueprint, request, jsonify
from app.models import User
from app import db, bcrypt
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity, get_jwt
from app.utils import role_required

bp = Blueprint("auth", __name__, url_prefix="/api")

# Benutzerregistrierung
@bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'customer')

    if not username or not email or not password:
        return jsonify({"message": "All fields (username, email, password) are required!"}), 400

    if User.query.filter_by(username=username).first():
        return jsonify({"message": "Username already exists!"}), 409
    if User.query.filter_by(email=email).first():
        return jsonify({"message": "Email already exists!"}), 409

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    new_user = User(username=username, email=email, password=hashed_password, role=role)
    db.session.add(new_user)
    db.session.commit()

    return jsonify({"message": "User registered successfully!"}), 201

# Benutzeranmeldung
@bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    username = data.get("username")
    password = data.get("password")

    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({"message": "Invalid credentials!"}), 401

    if not bcrypt.check_password_hash(user.password, password):
        return jsonify({"message": "Invalid credentials!"}), 401

    access_token = create_access_token(identity=str(user.id), additional_claims={"role": user.role})
    return jsonify({"access_token": access_token}), 200

# Benutzerinformationen abrufen (geschützt)
@bp.route("/profile", methods=["GET"])
@jwt_required()
def user_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if not user:
        return jsonify({"message": "User not found!"}), 404

    return jsonify({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role
    }), 200

# Token überprüfen (Debugging-Endpunkt)
@bp.route("/check_token", methods=["GET"])
@jwt_required()
def check_token():
    claims = get_jwt()
    return jsonify({"message": "Token ist gültig!", "claims": claims}), 200

# Benutzer anlegen (Admin)
@bp.route("/users", methods=["POST"])
@jwt_required()
@role_required("admin")
def create_user():
    data = request.get_json()
    username = data.get("username")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role", "restaurant_user")
    restaurant_name = data.get("restaurant_name")
    restaurant_address = data.get("restaurant_address")
    restaurant_image = data.get("restaurant_image")

    if User.query.filter_by(username=username).first():
        return jsonify({"message": "Username already exists!"}), 409
    if User.query.filter_by(email=email).first():
        return jsonify({"message": "Email already exists!"}), 409

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    new_user = User(
        username=username,
        email=email,
        password=hashed_password,
        role=role,
        restaurant_name=restaurant_name,
        restaurant_address=restaurant_address,
        restaurant_image=restaurant_image
    )
    db.session.add(new_user)
    db.session.commit()

    return jsonify({"message": "User created successfully!"}), 201

# Benutzer löschen (Admin)
@bp.route("/users/<int:user_id>", methods=["DELETE"])
@jwt_required()
@role_required("admin")
def delete_user(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({"message": "User not found!"}), 404
    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "User deleted successfully!"}), 200

# Profil bearbeiten
@bp.route("/profile", methods=["PUT"])
@jwt_required()
@role_required("restaurant_user")
def update_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if not user:
        return jsonify({"message": "User not found!"}), 404

    data = request.get_json()
    user.restaurant_name = data.get("restaurant_name", user.restaurant_name)
    user.restaurant_address = data.get("restaurant_address", user.restaurant_address)
    user.restaurant_image = data.get("restaurant_image", user.restaurant_image)
    db.session.commit()

    return jsonify({"message": "Profile updated successfully!"}), 200

# Alle Benutzer abrufen (Admin)
@bp.route("/users", methods=["GET"])
@jwt_required()
@role_required("admin")
def get_users():
    users = User.query.all()  # Alle Benutzer aus der Datenbank abrufen
    result = [
        {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "restaurant_name": user.restaurant_name,
            "restaurant_address": user.restaurant_address,
            "restaurant_image": user.restaurant_image,
        }
        for user in users
    ]
    return jsonify({"users": result}), 200
