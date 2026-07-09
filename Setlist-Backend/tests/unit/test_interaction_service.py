import pytest

from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.models.liked.liked_albums import LikedAlbums
from app.models.liked.liked_episodes import LikedEpisodes
from app.models.liked.liked_singles import LikedSingles
from app.models.listened_to.listened_to_albums import ListenedToAlbums
from app.models.listened_to.listened_to_episodes import ListenedToEpisodes
from app.models.listened_to.listened_to_singles import ListenedToSingles
from app.models.backlogs.backlogs_albums import BacklogsAlbums
from app.models.backlogs.backlogs_episodes import BacklogsEpisodes
from app.models.backlogs.backlogs_singles import BacklogsSingles
from app.models.ratings.ratings_albums import RatingsAlbums
from app.models.ratings.ratings_episodes import RatingsEpisodes
from app.models.ratings.ratings_singles import RatingsSingles
from app.models.users import Users
from app.services.interaction_service import InteractionService

SERVICE_MODULE = "app.services.interaction_service"


def _make_user(session, id, name="User", password="testpassword"):
    user = Users(id=id, name=name, profile_picture="pfp.jpg", password=password,
                 email=f"user{id}@example.com", last_liked_index=0, last_liked_list_index=0)
    session.add(user)
    session.commit()
    return user


def _make_album(session, id, title="Album"):
    album = Albums(id=id, title=title, cover_medium="c", artist="a", genre="g",
                    type="album", duration=1, release_date="2020", label="l")
    session.add(album)
    session.commit()
    return album


def _make_single(session, id, title="Single"):
    single = Singles(id=id, title=title, cover_medium="c", artist="a", genre="g",
                      type="single", duration=1, release_date="2020", label="l")
    session.add(single)
    session.commit()
    return single


def _make_episode(session, id, title="Episode"):
    episode = Episodes(id=id, title=title, cover_medium="c", artist="a", genre="g",
                        type="ep", duration=1, release_date="2020", label="l")
    session.add(episode)
    session.commit()
    return episode


@pytest.fixture(autouse=True)
def app_context(app):
    with app.app_context():
        yield


class TestLikeEntry:
    def test_likes_album(self, session):
        user = _make_user(session, 1)
        _make_album(session, 100)

        InteractionService.like_entry(user, 100)

        liked = session.query(LikedAlbums).filter_by(user_id=user.id, album_id=100).first()
        assert liked is not None
        assert liked.rank == 0
        assert user.last_liked_index == 1

    def test_likes_single(self, session):
        user = _make_user(session, 2)
        _make_single(session, 101)

        InteractionService.like_entry(user, 101)

        assert session.query(LikedSingles).filter_by(user_id=user.id, single_id=101).first() is not None

    def test_likes_episode(self, session):
        user = _make_user(session, 3)
        _make_episode(session, 102)

        InteractionService.like_entry(user, 102)

        assert session.query(LikedEpisodes).filter_by(user_id=user.id, episode_id=102).first() is not None

    def test_does_not_duplicate_like_or_increment_rank_again(self, session):
        user = _make_user(session, 4)
        _make_album(session, 103)

        InteractionService.like_entry(user, 103)
        InteractionService.like_entry(user, 103)

        count = session.query(LikedAlbums).filter_by(user_id=user.id, album_id=103).count()
        assert count == 1
        assert user.last_liked_index == 1

    def test_does_nothing_for_unknown_entry(self, session):
        user = _make_user(session, 5)

        InteractionService.like_entry(user, 99999)

        assert session.query(LikedAlbums).count() == 0
        assert user.last_liked_index == 0


class TestUnlikeEntry:
    def test_unlikes_album(self, session):
        user = _make_user(session, 6)
        _make_album(session, 104)
        InteractionService.like_entry(user, 104)

        InteractionService.unlike_entry(user, 104)

        assert session.query(LikedAlbums).filter_by(user_id=user.id, album_id=104).first() is None

    def test_noop_if_not_liked(self, session):
        user = _make_user(session, 7)
        _make_album(session, 105)

        InteractionService.unlike_entry(user, 105)

        assert session.query(LikedAlbums).count() == 0


class TestListenToEntry:
    def test_marks_album_as_listened(self, session):
        user = _make_user(session, 8)
        _make_album(session, 106)

        InteractionService.listen_to_entry(user, 106)

        entry = session.query(ListenedToAlbums).filter_by(user_id=user.id, album_id=106).first()
        assert entry is not None

    def test_marks_single_as_listened(self, session):
        user = _make_user(session, 9)
        _make_single(session, 107)

        InteractionService.listen_to_entry(user, 107)

        assert session.query(ListenedToSingles).filter_by(user_id=user.id, single_id=107).first() is not None

    def test_marks_episode_as_listened(self, session):
        user = _make_user(session, 10)
        _make_episode(session, 108)

        InteractionService.listen_to_entry(user, 108)

        assert session.query(ListenedToEpisodes).filter_by(user_id=user.id, episode_id=108).first() is not None

    def test_unlisten_removes_entry(self, session):
        user = _make_user(session, 11)
        _make_album(session, 109)
        InteractionService.listen_to_entry(user, 109)

        InteractionService.unlisten_to_entry(user, 109)

        assert session.query(ListenedToAlbums).filter_by(user_id=user.id, album_id=109).first() is None

    def test_unlisten_noop_if_not_listened(self, session):
        user = _make_user(session, 12)
        _make_album(session, 110)

        InteractionService.unlisten_to_entry(user, 110)

        assert session.query(ListenedToAlbums).count() == 0


class TestBacklogEntry:
    def test_adds_album_to_backlog(self, session):
        user = _make_user(session, 13)
        _make_album(session, 111)

        InteractionService.backlog_entry(user, 111)

        assert session.query(BacklogsAlbums).filter_by(user_id=user.id, album_id=111).first() is not None

    def test_adds_single_to_backlog(self, session):
        user = _make_user(session, 14)
        _make_single(session, 112)

        InteractionService.backlog_entry(user, 112)

        assert session.query(BacklogsSingles).filter_by(user_id=user.id, single_id=112).first() is not None

    def test_adds_episode_to_backlog(self, session):
        user = _make_user(session, 15)
        _make_episode(session, 113)

        InteractionService.backlog_entry(user, 113)

        assert session.query(BacklogsEpisodes).filter_by(user_id=user.id, episode_id=113).first() is not None

    def test_debacklog_removes_entry(self, session):
        user = _make_user(session, 16)
        _make_album(session, 114)
        InteractionService.backlog_entry(user, 114)

        InteractionService.debacklog_entry(user, 114)

        assert session.query(BacklogsAlbums).filter_by(user_id=user.id, album_id=114).first() is None

    def test_debacklog_noop_if_not_backlogged(self, session):
        user = _make_user(session, 17)
        _make_album(session, 115)

        InteractionService.debacklog_entry(user, 115)

        assert session.query(BacklogsAlbums).count() == 0

class TestRateEntry:
    def test_creates_rating_for_album(self, session):
        user = _make_user(session, 18)
        _make_album(session, 116)

        InteractionService.rate_entry(user, 116, 4)

        rating = session.query(RatingsAlbums).filter_by(user_id=user.id, album_id=116).first()
        assert rating is not None
        assert rating.rating == 4
        assert user.last_liked_index == 1

    def test_updates_existing_rating_without_incrementing_rank_again(self, session):
        user = _make_user(session, 19)
        _make_album(session, 117)

        InteractionService.rate_entry(user, 117, 3)
        InteractionService.rate_entry(user, 117, 5)

        rating = session.query(RatingsAlbums).filter_by(user_id=user.id, album_id=117).first()
        assert rating.rating == 5
        assert session.query(RatingsAlbums).filter_by(user_id=user.id, album_id=117).count() == 1
        assert user.last_liked_index == 1

    def test_creates_rating_for_single(self, session):
        user = _make_user(session, 20)
        _make_single(session, 118)

        InteractionService.rate_entry(user, 118, 2)

        assert session.query(RatingsSingles).filter_by(user_id=user.id, single_id=118).first() is not None

    def test_creates_rating_for_episode(self, session):
        user = _make_user(session, 21)
        _make_episode(session, 119)

        InteractionService.rate_entry(user, 119, 1)

        assert session.query(RatingsEpisodes).filter_by(user_id=user.id, episode_id=119).first() is not None

    def test_does_nothing_for_unknown_entry(self, session):
        user = _make_user(session, 22)

        InteractionService.rate_entry(user, 99999, 5)

        assert session.query(RatingsAlbums).count() == 0