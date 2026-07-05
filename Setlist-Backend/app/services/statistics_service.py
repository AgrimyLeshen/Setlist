import requests
from sqlalchemy import func

from app.extensions import db
from flask import current_app

from app.models.backlogs.backlogs_albums import BacklogsAlbums
from app.models.backlogs.backlogs_episodes import BacklogsEpisodes
from app.models.backlogs.backlogs_singles import BacklogsSingles
from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.models.liked.liked_albums import LikedAlbums
from app.models.liked.liked_episodes import LikedEpisodes
from app.models.liked.liked_singles import LikedSingles
from app.models.listened_to.listened_to_albums import ListenedToAlbums
from app.models.listened_to.listened_to_episodes import ListenedToEpisodes
from app.models.listened_to.listened_to_singles import ListenedToSingles
from app.models.ratings.ratings_albums import RatingsAlbums
from app.models.ratings.ratings_episodes import RatingsEpisodes
from app.models.ratings.ratings_singles import RatingsSingles


def _user_has(model, user, entry_field, entry_id):
    if user is None:
        return False

    return (
        db.session.query(model.id)
        .filter(model.user_id == user.id, entry_field == entry_id)
        .first()
        is not None
    )

def _user_has_id(model, user_id, entry_field, entry_id):
    return (
        db.session.query(model.id)
        .filter(
            model.user_id == user_id,
            entry_field == entry_id
        )
        .first()
        is not None
    )

def _count(model, entry_field, entry_id):
    return (
        db.session.query(model)
        .filter(entry_field == entry_id)
        .count()
    )

def _get_rating_model(entry_id):

    if db.session.get(Albums, entry_id):
        return RatingsAlbums

    if db.session.get(Singles, entry_id):
        return RatingsSingles

    if db.session.get(Episodes, entry_id):
        return RatingsEpisodes

    return None

def _get_rating_stats(user, entry_id, model, entry_column):
    distribution = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}

    results = (
        db.session.query(model.rating, func.count(model.id))
        .filter(entry_column == entry_id)
        .group_by(model.rating)
        .all()
    )

    total = 0

    for rating, count in results:
        distribution[rating] = count
        total += count

    if user is None:
        user_rating = None
    else:
        user_rating = (
            db.session.query(model.rating)
            .filter(entry_column == entry_id, model.user_id == user.id)
            .first()
        )

    return {
        "distribution": distribution,
        "total": total,
        "user_status": user_rating[0] if user_rating else None
    }

def _get_like_stats(user, entry_id, model, entry_column):
    return {
        "total": _count(model, entry_column, entry_id),
        "user_status": _user_has(model, user, entry_column, entry_id)
    }

def _get_listened_stats(user, entry_id, model, entry_column):
    return {
        "total": _count(model, entry_column, entry_id),
        "user_status": _user_has(model, user, entry_column, entry_id)
    }

def _get_backlog_stats(user, entry_id, model, entry_column):
    return {
        "total": _count(model, entry_column, entry_id),
        "user_status": _user_has(model, user, entry_column, entry_id)
    }

class StatisticsService:
    @staticmethod
    def get_entry_statistics(user, entry_id):

        if db.session.get(Albums, entry_id):
            rating_model = RatingsAlbums
            like_model = LikedAlbums
            listen_model = ListenedToAlbums
            backlog_model = BacklogsAlbums

            entry_col_rating = RatingsAlbums.album_id
            entry_col_like = LikedAlbums.album_id
            entry_col_listen = ListenedToAlbums.album_id
            entry_col_backlog = BacklogsAlbums.album_id

        elif db.session.get(Singles, entry_id):
            rating_model = RatingsSingles
            like_model = LikedSingles
            listen_model = ListenedToSingles
            backlog_model = BacklogsSingles

            entry_col_rating = RatingsSingles.single_id
            entry_col_like = LikedSingles.single_id
            entry_col_listen = ListenedToSingles.single_id
            entry_col_backlog = BacklogsSingles.single_id

        elif db.session.get(Episodes, entry_id):
            rating_model = RatingsEpisodes
            like_model = LikedEpisodes
            listen_model = ListenedToEpisodes
            backlog_model = BacklogsEpisodes

            entry_col_rating = RatingsEpisodes.episode_id
            entry_col_like = LikedEpisodes.episode_id
            entry_col_listen = ListenedToEpisodes.episode_id
            entry_col_backlog = BacklogsEpisodes.episode_id

        else:
            return None

        return {
            "ratings": _get_rating_stats(user, entry_id, rating_model, entry_col_rating),
            "likes": _get_like_stats(user, entry_id, like_model, entry_col_like),
            "listened": _get_listened_stats(user, entry_id, listen_model, entry_col_listen),
            "backlog": _get_backlog_stats(user, entry_id, backlog_model, entry_col_backlog),
        }

    @staticmethod
    def get_user_entry_status(user_id, entry_id):

        if db.session.get(Albums, entry_id):
            rating_model = RatingsAlbums
            like_model = LikedAlbums
            listen_model = ListenedToAlbums
            backlog_model = BacklogsAlbums

            rating_col = RatingsAlbums.album_id
            like_col = LikedAlbums.album_id
            listen_col = ListenedToAlbums.album_id
            backlog_col = BacklogsAlbums.album_id

        elif db.session.get(Singles, entry_id):
            rating_model = RatingsSingles
            like_model = LikedSingles
            listen_model = ListenedToSingles
            backlog_model = BacklogsSingles

            rating_col = RatingsSingles.single_id
            like_col = LikedSingles.single_id
            listen_col = ListenedToSingles.single_id
            backlog_col = BacklogsSingles.single_id

        elif db.session.get(Episodes, entry_id):
            rating_model = RatingsEpisodes
            like_model = LikedEpisodes
            listen_model = ListenedToEpisodes
            backlog_model = BacklogsEpisodes

            rating_col = RatingsEpisodes.episode_id
            like_col = LikedEpisodes.episode_id
            listen_col = ListenedToEpisodes.episode_id
            backlog_col = BacklogsEpisodes.episode_id

        else:
            return None

        rating = (
            db.session.query(rating_model.rating)
            .filter(
                rating_model.user_id == user_id,
                rating_col == entry_id
            )
            .first()
        )
        return {
            "rating": rating[0] if rating else None,
            "liked": _user_has_id(like_model, user_id, like_col, entry_id),
            "listened": _user_has_id(listen_model, user_id, listen_col, entry_id),
            "backlog": _user_has_id(backlog_model, user_id, backlog_col, entry_id),
        }