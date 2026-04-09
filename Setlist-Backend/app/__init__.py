from flask import Flask

def create_app():
    app: Flask = Flask(__name__)
    create_routes(app)
    return app

def create_routes(app: Flask):
    from app.routes.health import health
    app.register_blueprint(health, url_prefix="/api/health")