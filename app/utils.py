# app/utils.py
from flask import jsonify
from flask_jwt_extended import jwt_required, get_jwt
from functools import wraps

def role_required(required_role):
    def decorator(func):
        @wraps(func)
        @jwt_required()
        def wrapper(*args, **kwargs):
            claims = get_jwt()
            role = claims.get("role")
            if role != required_role:
                return jsonify({"message": "Access forbidden!"}), 403
            return func(*args, **kwargs)
        return wrapper
    return decorator