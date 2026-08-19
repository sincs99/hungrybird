from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_migrate import Migrate

# Initialisiere Erweiterungen
db = SQLAlchemy()
bcrypt = Bcrypt()
jwt = JWTManager()
migrate = Migrate()

def create_app():
    """Erstellt die Flask-App mit allen Konfigurationen und Erweiterungen."""
    app = Flask(__name__)
    app.url_map.strict_slashes = False

    # App-Konfiguration laden
    app.config.from_object("config.Config")

    # Erweiterungen initialisieren
    db.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)

    # CORS aktivieren
    CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}}, supports_credentials=True)

    # Routen registrieren
    from app.routes import auth, vouchers
    app.register_blueprint(auth.bp)
    app.register_blueprint(vouchers.bp)

    # Debugging: JWT-Callbacks für Fehlerbehandlung
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({"message": "The token has expired."}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return jsonify({"message": "Invalid token."}), 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return jsonify({"message": "Missing authorization token."}), 401

    # Debugging: Fehlerhandler für SQLAlchemy
    @app.errorhandler(500)
    def handle_internal_error(e):
        return jsonify({"message": "An internal server error occurred.", "error": str(e)}), 500

    # Debugging: CORS-Preflight-Anfragen behandeln
    @app.before_request
    def handle_preflight():
        if request.method == "OPTIONS":
            response = jsonify({"message": "CORS preflight successful"})
            response.headers["Access-Control-Allow-Origin"] = "http://localhost:3000"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
            response.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type"
            response.headers["Access-Control-Allow-Credentials"] = "true"
            return response

    # Healthcheck-Route (optional für Debugging)
    @app.route("/api/healthcheck", methods=["GET"])
    def healthcheck():
        return jsonify({"status": "ok", "message": "App is running smoothly!"}), 200

    return app
