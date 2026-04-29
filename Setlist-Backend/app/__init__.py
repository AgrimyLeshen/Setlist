import logging
import os
from functools import wraps
from flask import Flask, jsonify, request
from sqlalchemy import inspect
from app.extensions import db
#insert models here
from app.models.single import Single
from app.models.listened_to import ListenedTo
from app.models.user import User

from app.services import password_service
from app.services.base_dataset_service import BaseDatasetService
from app.services.password_service import PasswordService


def create_app():
    app: Flask = Flask(__name__)
    setup_logging(app)
    create_database(app)
    create_services(app)
    create_base_dataset(app)
    create_routes(app)
    return app

def setup_logging(app: Flask):
    if app.debug:
        return
    gunicorn_logger = logging.getLogger('gunicorn.error')
    app.logger.handlers = gunicorn_logger.handlers
    app.logger.setLevel(gunicorn_logger.level)

def create_routes(app: Flask):
    from app.routes.health import health
    app.register_blueprint(health, url_prefix="/api/health")

    from app.routes.user import user
    app.register_blueprint(user, url_prefix="/api/user")

    from app.routes.single import single
    app.register_blueprint(single, url_prefix="/api/single")

def create_services(app: Flask):
    app.password_service = PasswordService()

def create_database(app: Flask):
    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get("SQLALCHEMY_DATABASE_URI",
                                                           "postgresql://user:password@localhost:5432/mydb")
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    app.logger.info(f"Connecting to database: {app.config['SQLALCHEMY_DATABASE_URI']}")
    db.init_app(app)

    with app.app_context():
        inspector = inspect(db.engine)
        for table_name, table_obj in db.metadata.tables.items():
            if not inspector.has_table(table_name):
                try:
                    table_obj.create(db.engine)
                    app.logger.info(f"Created table: {table_name}")
                except Exception as e:
                    app.logger.error(f"Error creating table {table_name}: {e}")
            else:
                app.logger.info(f"Table {table_name} already exists")

def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({"message": "Token is missing"}), 401

        parts = token.split()
        if len(parts) != 2 or parts[0].lower() != "bearer":
            return jsonify({"message": "Invalid Authorization header"}), 401

        token = parts[1]

        user_id = PasswordService.verify_token(token)
        if not user_id:
            return jsonify({"message": "Invalid or expired Token"}), 401

        user = db.session.get(User, user_id)
        if not user:
            return jsonify({"message": "User not found"}), 401
        return f(user = user, *args, **kwargs)
    return decorated

def create_base_dataset(app: Flask):
    app.logger.info(BaseDatasetService.get_dataset())