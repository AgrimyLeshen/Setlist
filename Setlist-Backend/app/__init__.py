import logging
import os
from functools import wraps
from flask import Flask, jsonify, request
from sqlalchemy import inspect
from app.extensions import db
from flask_cors import CORS
from apscheduler.schedulers.background import BackgroundScheduler

#insert models here

#database---------------------------------------------------------------------
from app.models.users import Users
from app.models.friends import Friends
from app.models.entries.albums import Albums
from app.models.entries.singles import Singles
from app.models.entries.episodes import Episodes
from app.models.entries.charts import Charts

from app.models.listened_to.listened_to_albums import ListenedToAlbums
from app.models.listened_to.listened_to_singles import ListenedToSingles
from app.models.listened_to.listened_to_episodes import ListenedToEpisodes

from app.models.liked.liked_singles import LikedSingles
from app.models.liked.liked_episodes import LikedEpisodes
from app.models.liked.liked_albums import LikedAlbums

from app.models.backlogs.backlogs_singles import BacklogsSingles
from app.models.backlogs.backlogs_episodes import BacklogsEpisodes
from app.models.backlogs.backlogs_albums import BacklogsAlbums

from app.models.ratings.ratings_singles import RatingsSingles
from app.models.ratings.ratings_episodes import RatingsEpisodes
from app.models.ratings.ratings_albums import RatingsAlbums

from app.models.lists.lists import Lists
from app.models.lists.liked_lists import LikedLists
from app.models.lists.lists_albums import ListsAlbums
from app.models.lists.lists_episodes import ListsEpisodes
from app.models.lists.lists_singles import ListsSingles

from app.models.comments.list_comments import ListComments
from app.models.comments.single_comments import SingleComments
from app.models.comments.album_comments import AlbumComments
from app.models.comments.episode_comments import EpisodeComments
from app.models.comments.liked_list_comments import LikedListComments
from app.models.comments.liked_single_comments import LikedSingleComments
from app.models.comments.liked_album_comments import LikedAlbumComments
from app.models.comments.liked_episode_comments import LikedEpisodeComments

#services--------------------------------------------------------------------
from app.services.password_service import PasswordService
from app.services.base_dataset_service import BaseDatasetService
from app.services.entry_service import EntryService
from app.services.charts_service import ChartsService


def create_app(testing: bool = False) -> Flask:
    app: Flask = Flask(__name__)

    CORS(
        app,
        resources={r"/api/*": {"origins": "http://localhost:5173"}}
    )
    if testing:
        os.environ["SQLALCHEMY_DATABASE_URI"] = "sqlite:///:memory:"
        os.environ["JWT_SECRET_KEY"] = "test_key"


    @app.route("/test")
    def test():
        return "test works"

    setup_logging(app)
    create_database(app)
    create_services(app)
    if not testing:
        create_base_dataset(app)
        debug_charts(app)
        start_scheduler(app)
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

    from app.routes.base_dataset import base_dataset
    app.register_blueprint(base_dataset, url_prefix="/api/base_dataset")

    from app.routes.entry import entry
    app.register_blueprint(entry, url_prefix="/api/entry")

    from app.routes.charts import charts
    app.register_blueprint(charts, url_prefix="/api/charts")

    from app.routes.list import list
    app.register_blueprint(list, url_prefix="/api/list")

def create_services(app: Flask):
    app.password_service = PasswordService()
    app.base_service = BaseDatasetService()
    app.entry_service = EntryService()

def create_database(app: Flask):
    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get("SQLALCHEMY_DATABASE_URI",
                                                           "postgresql+psycopg2://user:password@localhost:5432/mydb")
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    app.logger.info(f"Connecting to database: {app.config['SQLALCHEMY_DATABASE_URI']}")
    db.init_app(app)
    app.logger.info(db.metadata.tables.keys())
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

        user = db.session.get(Users, user_id)
        if not user:
            return jsonify({"message": "User not found"}), 401
        return f(user = user, *args, **kwargs)
    return decorated

def optional_login(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get("Authorization")

        user = None

        if token:
            parts = token.split()

            if len(parts) == 2 and parts[0].lower() == "bearer":
                user_id = PasswordService.verify_token(parts[1])

                if user_id:
                    user = db.session.get(Users, user_id)

        return f(user=user, *args, **kwargs)

    return decorated

def create_base_dataset(app: Flask):
    from app.services.base_dataset_service import BaseDatasetService
    with app.app_context():
        result = BaseDatasetService.initialize_dataset()
        app.logger.info(result)

# has to be deleted if deployed on an actual server, only exist for demonstration of the charts service
def debug_charts(app):
    with app.app_context():
        ChartsService.update_charts()

def start_scheduler(app):
    scheduler = BackgroundScheduler()
    def job():
        with app.app_context():
            ChartsService.update_charts()

    # update every month (Monday 03:00)
    scheduler.add_job(job, "cron", day="1-7", day_of_week="mon", hour=3, minute=0)
    scheduler.start()

