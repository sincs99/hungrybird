from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt
from functools import wraps
from datetime import timedelta

app = Flask(__name__)

# CORS aktivieren
CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}}, supports_credentials=True)

# Datenbankkonfiguration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///hungryhub.db'  # SQLite-Datenbank
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'your_jwt_secret_key'  # Geheimschlüssel für JWT
app.config['JWT_IDENTITY_CLAIM'] = 'sub'  # Identität wird in 'sub' gespeichert
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(minutes=30)  # Token-Gültigkeit

# Initialisierung
db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
jwt = JWTManager(app)

# Benutzer-Modell
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)
    role = db.Column(db.String(50), nullable=False, default="customer")  # Standardrolle ist Kunde

    def __repr__(self):
        return f"<User {self.username} - Role: {self.role}>"

# Decorator zur Rollenüberprüfung
def role_required(required_role):
    def decorator(func):
        @wraps(func)
        @jwt_required()
        def wrapper(*args, **kwargs):
            try:
                claims = get_jwt()
                role = claims.get("role")

                print("JWT Claims (role_required):", claims)  # Debugging-Ausgabe der Claims

                if not role:
                    print("Error: Role missing in token!")
                    return jsonify({"message": "Role is missing in token!", "debug_claims": claims}), 400

                if role != required_role:
                    print(f"Error: Insufficient role! Role provided: {role}, Required: {required_role}")
                    return jsonify({"message": "Access forbidden: Insufficient role!", "role": role, "required_role": required_role}), 403

                return func(*args, **kwargs)
            except Exception as e:
                print("Error in role_required:", str(e))  # Debugging-Ausgabe des Fehlers
                return jsonify({"error": f"Decorator error: {str(e)}"}), 400
        return wrapper
    return decorator

# Healthcheck-Route
@app.route('/api/healthcheck', methods=['GET'])
def healthcheck():
    return jsonify({"status": "ok", "message": "Backend is running with CORS, DB setup, and Auth!"}), 200

# Registrierung eines neuen Benutzers
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'customer')  # Standardrolle ist 'customer'

    # Validierung der Eingabedaten
    if not username or not email or not password:
        return jsonify({"message": "All fields are required!"}), 400
    if role not in ['admin', 'restaurant_user', 'customer']:
        return jsonify({"message": "Invalid role!"}), 400

    # Überprüfen, ob der Benutzer schon existiert
    if User.query.filter_by(username=username).first():
        return jsonify({"message": "Username already exists!"}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({"message": "Email already exists!"}), 400

    # Passwort hashen
    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')

    # Neuen Benutzer erstellen
    new_user = User(username=username, email=email, password=hashed_password, role=role)
    db.session.add(new_user)
    db.session.commit()

    return jsonify({"message": "User created successfully!"}), 201

# Login und JWT-Token generieren
@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    # Validierung der Eingabedaten
    if not username or not password:
        return jsonify({"message": "Username and password are required!"}), 400

    # Benutzer finden
    user = User.query.filter_by(username=username).first()
    if not user or not bcrypt.check_password_hash(user.password, password):
        return jsonify({"message": "Invalid credentials!"}), 401

    # JWT-Token erstellen (mit Rolle und ID als String)
    access_token = create_access_token(identity=str(user.id), additional_claims={"role": user.role})
    print("Generated Access Token:", access_token)  # Debugging-Ausgabe des Tokens
    return jsonify({"message": "Login successful!", "access_token": access_token}), 200

# Beispiel für eine Admin-Route
@app.route('/api/admin', methods=['GET'])
@role_required("admin")
def admin_route():
    try:
        claims = get_jwt()
        user_id = claims.get("sub")
        user_role = claims.get("role")

        print("Admin Route Claims:", claims)  # Debugging-Ausgabe der Claims
        print("Admin Route Identity:", user_id, "Role:", user_role)  # Zusätzliche Debugging-Ausgabe

        return jsonify({"message": f"Welcome, Admin with ID {user_id} and Role {user_role}!"}), 200
    except Exception as e:
        print("Error in Admin Route:", str(e))  # Debugging-Ausgabe des Fehlers
        return jsonify({"error": f"Admin route error: {str(e)}"}), 400

# Beispiel für eine Restaurant-Benutzer-Route
@app.route('/api/restaurant', methods=['GET'])
@role_required("restaurant_user")
def restaurant_route():
    return jsonify({"message": "Welcome, Restaurant User!"}), 200

# Beispiel für eine Kunden-Route
@app.route('/api/customer', methods=['GET'])
@role_required("customer")
def customer_route():
    return jsonify({"message": "Welcome, Customer!"}), 200

@app.before_request
def before_request():
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        print("Authorization Header fehlt!")
    else:
        print("Authorization Header:", auth_header)

# Beispiel für eine geschützte allgemeine Route
@app.route('/api/protected', methods=['GET'])
@jwt_required()
def protected():
    try:
        claims = get_jwt()
        print("Protected Route Claims:", claims)  # Debugging-Ausgabe der Claims

        user_id = claims.get("sub")
        user_role = claims.get("role")
        return jsonify({"message": f"User ID: {user_id}, Role: {user_role}"}), 200
    except Exception as e:
        print("Error in Protected Route:", str(e))  # Debugging-Ausgabe des Fehlers
        return jsonify({"error": str(e)}), 400

if __name__ == '__main__':
    # Datenbank initialisieren
    with app.app_context():
        db.create_all()  # Erstellt die Tabellen, falls sie noch nicht existieren
    app.run(debug=True)
