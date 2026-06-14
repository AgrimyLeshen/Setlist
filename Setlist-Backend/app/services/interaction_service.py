from ast import parse

from app import db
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
from app.models.users import Users


# -------------------------------------------------------------------------------------
# liked
# -------------------------------------------------------------------------------------

def _like_album(user, album):
    ranking = user.last_liked_index
    if db.session.query(LikedAlbums).where(LikedAlbums.user_id == user.id, LikedAlbums.album_id == album.id).first():
        return
    new_entry = LikedAlbums(user_id= user.id, album_id=album.id, rank=ranking)
    user.last_liked_index = ranking + 1
    db.session.add(new_entry)
    db.session.commit()

def _like_single(user, single):
    ranking = user.last_liked_index
    if db.session.query(LikedSingles).where(LikedSingles.user_id == user.id, LikedSingles.single_id == single.id).first():
        return
    new_entry = LikedSingles(user_id= user.id, single_id=single.id, rank=ranking)
    user.last_liked_index = ranking + 1
    db.session.add(new_entry)
    db.session.commit()

def _like_episode(user, episode):
    ranking = user.last_liked_index
    if db.session.query(LikedEpisodes).where(LikedEpisodes.user_id == user.id, LikedEpisodes.episode_id == episode.id).first():
        return
    new_entry = LikedEpisodes(user_id= user.id, episode_id=episode.id, rank=ranking)
    user.last_liked_index = ranking + 1
    db.session.add(new_entry)
    db.session.commit()

def _unlike_album(user, album):
    db_entry = db.session.query(LikedAlbums).where(LikedAlbums.user_id == user.id, LikedAlbums.album_id == album.id).first()
    if db_entry is None:
        return
    db.session.delete(db_entry)
    db.session.commit()

def _unlike_single(user, single):
    db_entry = db.session.query(LikedSingles).where(LikedSingles.user_id == user.id, LikedSingles.single_id == single.id).first()
    if db_entry is None:
        return
    db.session.delete(db_entry)
    db.session.commit()

def _unlike_episode(user, episode):
    db_entry = db.session.query(LikedEpisodes).where(LikedEpisodes.user_id == user.id,LikedEpisodes.episode_id == episode.id).first()
    if db_entry is None:
        return
    db.session.delete(db_entry)
    db.session.commit()

# -------------------------------------------------------------------------------------
# listened_to
# -------------------------------------------------------------------------------------

def _listen_album(user, album):
    ranking = user.last_liked_index
    if db.session.query(ListenedToAlbums).where(ListenedToAlbums.user_id == user.id, ListenedToAlbums.album_id == album.id).first():
        return
    new_entry = ListenedToAlbums(user_id= user.id, album_id=album.id, rank=ranking)
    user.last_liked_index = ranking + 1
    db.session.add(new_entry)
    db.session.commit()

def _listen_single(user, single):
    ranking = user.last_liked_index
    if db.session.query(ListenedToSingles).where(ListenedToSingles.user_id == user.id, ListenedToSingles.single_id == single.id).first():
        return
    new_entry = ListenedToSingles(user_id= user.id, single_id=single.id, rank=ranking)
    user.last_liked_index = ranking + 1
    db.session.add(new_entry)
    db.session.commit()

def _listen_episode(user, episode):
    ranking = user.last_liked_index
    if db.session.query(ListenedToEpisodes).where(ListenedToEpisodes.user_id == user.id, ListenedToEpisodes.episode_id == episode.id).first():
        return
    new_entry = ListenedToEpisodes(user_id= user.id, episode_id=episode.id, rank=ranking)
    user.last_liked_index = ranking + 1
    db.session.add(new_entry)
    db.session.commit()

def _unlisten_album(user, album):
    db_entry = db.session.query(ListenedToAlbums).where(ListenedToAlbums.user_id == user.id, ListenedToAlbums.album_id == album.id).first()
    if db_entry is None:
        return
    db.session.delete(db_entry)
    db.session.commit()

def _unlisten_single(user, single):
    db_entry = db.session.query(ListenedToSingles).where(ListenedToSingles.user_id == user.id, ListenedToSingles.single_id == single.id).first()
    if db_entry is None:
        return
    db.session.delete(db_entry)
    db.session.commit()

def _unlisten_episode(user, episode):
    db_entry = db.session.query(ListenedToEpisodes).where(ListenedToEpisodes.user_id == user.id,ListenedToEpisodes.episode_id == episode.id).first()
    if db_entry is None:
        return
    db.session.delete(db_entry)
    db.session.commit()


# -------------------------------------------------------------------------------------
# backlogs
# -------------------------------------------------------------------------------------

def _backlog_album(user, album):
    ranking = user.last_liked_index
    if db.session.query(BacklogsAlbums).where(BacklogsAlbums.user_id == user.id, BacklogsAlbums.album_id == album.id).first():
        return
    new_entry = BacklogsAlbums(user_id= user.id, album_id=album.id, rank=ranking)
    user.last_liked_index = ranking + 1
    db.session.add(new_entry)
    db.session.commit()

def _backlog_single(user, single):
    ranking = user.last_liked_index
    if db.session.query(BacklogsSingles).where(BacklogsSingles.user_id == user.id, BacklogsSingles.single_id == single.id).first():
        return
    new_entry = BacklogsSingles(user_id= user.id, single_id=single.id, rank=ranking)
    user.last_liked_index = ranking + 1
    db.session.add(new_entry)
    db.session.commit()

def _backlog_episode(user, episode):
    ranking = user.last_liked_index
    if db.session.query(BacklogsEpisodes).where(BacklogsEpisodes.user_id == user.id, BacklogsEpisodes.episode_id == episode.id).first():
        return
    new_entry = BacklogsEpisodes(user_id= user.id, episode_id=episode.id, rank=ranking)
    user.last_liked_index = ranking + 1
    db.session.add(new_entry)
    db.session.commit()

def _debacklog_album(user, album):
    db_entry = db.session.query(BacklogsAlbums).where(BacklogsAlbums.user_id == user.id, BacklogsAlbums.album_id == album.id).first()
    if db_entry is None:
        return
    db.session.delete(db_entry)
    db.session.commit()

def _debacklog_single(user, single):
    db_entry = db.session.query(BacklogsSingles).where(BacklogsSingles.user_id == user.id, BacklogsSingles.single_id == single.id).first()
    if db_entry is None:
        return
    db.session.delete(db_entry)
    db.session.commit()

def _debacklog_episode(user, episode):
    db_entry = db.session.query(BacklogsEpisodes).where(BacklogsEpisodes.user_id == user.id,BacklogsEpisodes.episode_id == episode.id).first()
    if db_entry is None:
        return
    db.session.delete(db_entry)
    db.session.commit()

# -------------------------------------------------------------------------------------
# rating
# -------------------------------------------------------------------------------------

def _rate_album(user, album, rate):
    ranking = user.last_liked_index
    db_entry = db.session.query(RatingsAlbums).where(RatingsAlbums.user_id == user.id, RatingsAlbums.album_id == album.id).first()
    if db_entry is not None:
        db_entry.rating = rate
    else:
        new_entry = RatingsAlbums(user_id=user.id, album_id=album.id, rank=ranking, rating=rate)
        user.last_liked_index = ranking + 1
        db.session.add(new_entry)
    db.session.commit()

def _rate_single(user, single, rating):
    ranking = user.last_liked_index
    db_entry = db.session.query(RatingsSingles).where(RatingsSingles.user_id == user.id, RatingsSingles.single_id == single.id).first()
    if db_entry is not None:
        db_entry.rating = rating
    else:
        new_entry = RatingsSingles(user_id=user.id, single_id=single.id, rank=ranking, rating=rating)
        user.last_liked_index = ranking + 1
        db.session.add(new_entry)
    db.session.commit()

def _rate_episode(user, episode, rating):
    ranking = user.last_liked_index
    db_entry = db.session.query(RatingsEpisodes).where(RatingsEpisodes.user_id == user.id, RatingsEpisodes.episode_id == episode.id).first()
    if db_entry is not None:
        db_entry.rating = rating
    else:
        new_entry = RatingsEpisodes(user_id=user.id, episode_id=episode.id, rank=ranking, rating=rating)
        user.last_liked_index = ranking + 1
        db.session.add(new_entry)
    db.session.commit()

class InteractionService:

# -------------------------------------------------------------------------------------
# liked
# -------------------------------------------------------------------------------------

    @staticmethod
    def like_entry(user: Users, id):
        entry_data = db.session.get(Albums, id)
        if entry_data is not None:
            _like_album(user, entry_data)
            return

        entry_data = db.session.get(Singles, id)
        if entry_data is not None:
            _like_single(user, entry_data)
            return

        entry_data = db.session.get(Episodes, id)
        if entry_data is not None:
            _like_episode(user, entry_data)
            return

    @staticmethod
    def unlike_entry(user: Users, id):
        entry_data = db.session.get(Albums, id)
        if entry_data is not None:
            _unlike_album(user, entry_data)
            return

        entry_data = db.session.get(Singles, id)
        if entry_data is not None:
            _unlike_single(user, entry_data)
            return

        entry_data = db.session.get(Episodes, id)
        if entry_data is not None:
            _unlike_episode(user, entry_data)
            return

# -------------------------------------------------------------------------------------
# listened_to
# -------------------------------------------------------------------------------------

    @staticmethod
    def listen_to_entry(user: Users, id):
        entry_data = db.session.get(Albums, id)
        if entry_data is not None:
            _listen_album(user, entry_data)
            return

        entry_data = db.session.get(Singles, id)
        if entry_data is not None:
            _listen_single(user, entry_data)
            return

        entry_data = db.session.get(Episodes, id)
        if entry_data is not None:
            _listen_episode(user, entry_data)
            return

    @staticmethod
    def unlisten_to_entry(user: Users, id):
        entry_data = db.session.get(Albums, id)
        if entry_data is not None:
            _unlisten_album(user, entry_data)
            return

        entry_data = db.session.get(Singles, id)
        if entry_data is not None:
            _unlisten_single(user, entry_data)
            return

        entry_data = db.session.get(Episodes, id)
        if entry_data is not None:
            _unlisten_episode(user, entry_data)
            return

# -------------------------------------------------------------------------------------
# backlogs
# -------------------------------------------------------------------------------------

    @staticmethod
    def backlog_entry(user: Users, id):
        entry_data = db.session.get(Albums, id)
        if entry_data is not None:
            _backlog_album(user, entry_data)
            return

        entry_data = db.session.get(Singles, id)
        if entry_data is not None:
            _backlog_single(user, entry_data)
            return

        entry_data = db.session.get(Episodes, id)
        if entry_data is not None:
            _backlog_episode(user, entry_data)
            return

    @staticmethod
    def debacklog_entry(user: Users, id):
        entry_data = db.session.get(Albums, id)
        if entry_data is not None:
            _debacklog_album(user, entry_data)
            return

        entry_data = db.session.get(Singles, id)
        if entry_data is not None:
            _debacklog_single(user, entry_data)
            return

        entry_data = db.session.get(Episodes, id)
        if entry_data is not None:
            _debacklog_episode(user, entry_data)
            return

# -------------------------------------------------------------------------------------
# rating
# -------------------------------------------------------------------------------------
    @staticmethod
    def rate_entry(user: Users, id, rating):
        entry_data = db.session.get(Albums, id)
        if entry_data is not None:
            _rate_album(user, entry_data, rating)
            return

        entry_data = db.session.get(Singles, id)
        if entry_data is not None:
            _rate_single(user, entry_data, rating)
            return

        entry_data = db.session.get(Episodes, id)
        if entry_data is not None:
            _rate_episode(user, entry_data, rating)
            return