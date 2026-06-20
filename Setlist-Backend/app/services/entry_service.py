import requests
from sqlalchemy import func

from app.extensions import db
from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.models.ratings.ratings_albums import RatingsAlbums
from app.models.ratings.ratings_episodes import RatingsEpisodes
from app.models.ratings.ratings_singles import RatingsSingles

album_request_base = "https://api.deezer.com/album"

def _get_rating_model(entry_id):

    if db.session.get(Albums, entry_id):
        return RatingsAlbums

    if db.session.get(Singles, entry_id):
        return RatingsSingles

    if db.session.get(Episodes, entry_id):
        return RatingsEpisodes

    return None


class EntryService:

    # --------------------------------------------------------------------------------------
    # returns wanted table entry with all its data to the route
    # --------------------------------------------------------------------------------------

    @staticmethod
    def get_album(type, album_id):

        model = {
            "album": Albums,
            "single": Singles,
            "ep": Episodes
        }.get(type)

        if not model:
            return None

        entry = db.session.get(model, album_id)

        if entry:
            return entry.to_dict()

        return EntryService.create_entry(type, album_id)

    # -----------------------------------------------------------------------------------------------------------------
    # fetches data from Deezer with the wanted album ID and adds it to the table, then returns the entry to the route
    # -----------------------------------------------------------------------------------------------------------------

    @staticmethod
    def create_entry(type, album_id):

        response = requests.get(
            f"{album_request_base}/{album_id}"
        )

        if response.status_code != 200:
            return None

        data = response.json()

        genres = data.get('genres', {}).get('data', [])
        if genres:
            genre = genres[0].get('name')
        else:
            genre = None

        if type == 'album':
            value = Albums(
                id=data["id"],
                title=data["title"],
                artist=data["artist"]["name"],
                cover_medium=data["cover_medium"],
                genre= genre,
                type=data["record_type"],
                label=data["label"],
                duration=data["duration"],
                release_date=data["release_date"]
            )
        elif type == 'single':
            value = Singles(
                id=data["id"],
                title=data["title"],
                artist=data["artist"]["name"],
                cover_medium=data["cover_medium"],
                genre=genre,
                type=data["record_type"],
                label=data["label"],
                duration=data["duration"],
                release_date=data["release_date"]
            )
        elif type == 'ep':
            value = Episodes(
                id=data["id"],
                title=data["title"],
                artist=data["artist"]["name"],
                cover_medium=data["cover_medium"],
                genre=genre,
                type=data["record_type"],
                label=data["label"],
                duration=data["duration"],
                release_date=data["release_date"]
            )
        else:
            return None

        db.session.add(value)
        db.session.commit()

        return value.to_dict()

    @staticmethod
    def get_entry_rating(entry_id):
        rating_model = _get_rating_model(entry_id)

        if rating_model is None:
            return None

        distribution = {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0
        }
        if rating_model == RatingsAlbums:
            entry_column = RatingsAlbums.album_id

        elif rating_model == RatingsSingles:
            entry_column = RatingsSingles.single_id

        elif rating_model == RatingsEpisodes:
            entry_column = RatingsEpisodes.episode_id

        else:
            return None

        results = (
            db.session.query(rating_model.rating, func.count(rating_model.id))
            .filter(entry_column == entry_id)
            .group_by(rating_model.rating)
            .all()
        )
        for rating, count in results:
            distribution[rating] += count

        return distribution

