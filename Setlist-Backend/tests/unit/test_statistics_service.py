import pytest

from app.models.users import Users

from app.models.entries.albums import Albums
from app.models.entries.singles import Singles
from app.models.entries.episodes import Episodes

from app.models.liked.liked_albums import LikedAlbums
from app.models.liked.liked_singles import LikedSingles
from app.models.liked.liked_episodes import LikedEpisodes

from app.models.listened_to.listened_to_albums import ListenedToAlbums
from app.models.listened_to.listened_to_singles import ListenedToSingles
from app.models.listened_to.listened_to_episodes import ListenedToEpisodes

from app.models.backlogs.backlogs_albums import BacklogsAlbums
from app.models.backlogs.backlogs_singles import BacklogsSingles
from app.models.backlogs.backlogs_episodes import BacklogsEpisodes

from app.models.ratings.ratings_albums import RatingsAlbums
from app.models.ratings.ratings_singles import RatingsSingles
from app.models.ratings.ratings_episodes import RatingsEpisodes

from app.services.statistics_service import StatisticsService

SERVICE_MODULE = "app.services.statistics_service"


def _make_user(session, id, name="User", password="password"):
    user = Users(
        id=id,
        name=f"{id}{name}",
        profile_picture="pfp.jpg",
        password=password,
        email=f"user{id}@example.com",
        last_liked_index=0,
        last_liked_list_index=0,
    )
    session.add(user)
    session.commit()
    return user


def _make_album(session, id, title="Album"):
    album = Albums(
        id=id,
        title=title,
        cover_medium="cover.jpg",
        artist="Artist",
        genre="Genre",
        type="album",
        duration=1,
        release_date="2020",
        label="Label",
    )
    session.add(album)
    session.commit()
    return album


def _make_single(session, id, title="Single"):
    single = Singles(
        id=id,
        title=title,
        cover_medium="cover.jpg",
        artist="Artist",
        genre="Genre",
        type="single",
        duration=1,
        release_date="2020",
        label="Label",
    )
    session.add(single)
    session.commit()
    return single


def _make_episode(session, id, title="Episode"):
    episode = Episodes(
        id=id,
        title=title,
        cover_medium="cover.jpg",
        artist="Artist",
        genre="Genre",
        type="ep",
        duration=1,
        release_date="2020",
        label="Label",
    )
    session.add(episode)
    session.commit()
    return episode

def _rate_album(session, user_id, album_id, rating):
    session.add(
        RatingsAlbums(
            user_id=user_id,
            album_id=album_id,
            rating=rating,
            rank=0,
        )
    )
    session.commit()


def _like_album(session, user_id, album_id):
    session.add(
        LikedAlbums(
            user_id=user_id,
            album_id=album_id,
            rank=0,
        )
    )
    session.commit()


def _listen_album(session, user_id, album_id):
    session.add(
        ListenedToAlbums(
            user_id=user_id,
            album_id=album_id,
            rank=0,
        )
    )
    session.commit()


def _backlog_album(session, user_id, album_id):
    session.add(
        BacklogsAlbums(
            user_id=user_id,
            album_id=album_id,
            rank=0,
        )
    )
    session.commit()

def _rate_single(session, user_id, single_id, rating):
    session.add(
        RatingsSingles(
            user_id=user_id,
            single_id=single_id,
            rating=rating,
            rank=0,
        )
    )
    session.commit()


def _like_single(session, user_id, single_id):
    session.add(
        LikedSingles(
            user_id=user_id,
            single_id=single_id,
            rank=0,
        )
    )
    session.commit()


def _listen_single(session, user_id, single_id):
    session.add(
        ListenedToSingles(
            user_id=user_id,
            single_id=single_id,
            rank=0,
        )
    )
    session.commit()


def _backlog_single(session, user_id, single_id):
    session.add(
        BacklogsSingles(
            user_id=user_id,
            single_id=single_id,
            rank=0,
        )
    )
    session.commit()

def _rate_episode(session, user_id, episode_id, rating):
    session.add(
        RatingsEpisodes(
            user_id=user_id,
            episode_id=episode_id,
            rating=rating,
            rank=0,
        )
    )
    session.commit()


def _like_episode(session, user_id, episode_id):
    session.add(
        LikedEpisodes(
            user_id=user_id,
            episode_id=episode_id,
            rank=0,
        )
    )
    session.commit()


def _listen_episode(session, user_id, episode_id):
    session.add(
        ListenedToEpisodes(
            user_id=user_id,
            episode_id=episode_id,
            rank=0,
        )
    )
    session.commit()


def _backlog_episode(session, user_id, episode_id):
    session.add(
        BacklogsEpisodes(
            user_id=user_id,
            episode_id=episode_id,
            rank=0,
        )
    )
    session.commit()

@pytest.fixture(autouse=True)
def app_context(app):
    with app.app_context():
        yield


class TestGetEntryStatistics:

    def test_returns_none_for_unknown_entry(self, session):
        result = StatisticsService.get_entry_statistics(None, 99999)

        assert result is None

    def test_returns_empty_album_statistics(self, session):
        album = _make_album(session, 100)

        result = StatisticsService.get_entry_statistics(None, album.id)

        assert result["ratings"]["total"] == 0
        assert result["ratings"]["user_status"] is None

        assert result["likes"]["total"] == 0
        assert result["likes"]["user_status"] is False

        assert result["listened"]["total"] == 0
        assert result["listened"]["user_status"] is False

        assert result["backlog"]["total"] == 0
        assert result["backlog"]["user_status"] is False

    def test_returns_album_statistics_with_user_status(self, session):
        user = _make_user(session, 1)
        album = _make_album(session, 101)

        _rate_album(session, user.id, album.id, 5)
        _like_album(session, user.id, album.id)
        _listen_album(session, user.id, album.id)
        _backlog_album(session, user.id, album.id)

        result = StatisticsService.get_entry_statistics(user, album.id)

        assert result["ratings"]["total"] == 1
        assert result["ratings"]["user_status"] == 5

        assert result["likes"]["total"] == 1
        assert result["likes"]["user_status"] is True

        assert result["listened"]["total"] == 1
        assert result["listened"]["user_status"] is True

        assert result["backlog"]["total"] == 1
        assert result["backlog"]["user_status"] is True

    def test_returns_correct_rating_distribution(self, session):
        album = _make_album(session, 102)

        user1 = _make_user(session, 2)
        user2 = _make_user(session, 3)
        user3 = _make_user(session, 4)

        _rate_album(session, user1.id, album.id, 5)
        _rate_album(session, user2.id, album.id, 5)
        _rate_album(session, user3.id, album.id, 3)

        result = StatisticsService.get_entry_statistics(None, album.id)

        distribution = result["ratings"]["distribution"]

        assert distribution[1] == 0
        assert distribution[2] == 0
        assert distribution[3] == 1
        assert distribution[4] == 0
        assert distribution[5] == 2

        assert result["ratings"]["total"] == 3

    def test_returns_single_statistics(self, session):
        user = _make_user(session, 5)
        single = _make_single(session, 200)

        _rate_single(session, user.id, single.id, 4)
        _like_single(session, user.id, single.id)
        _listen_single(session, user.id, single.id)
        _backlog_single(session, user.id, single.id)

        result = StatisticsService.get_entry_statistics(user, single.id)

        assert result["ratings"]["user_status"] == 4
        assert result["likes"]["user_status"] is True
        assert result["listened"]["user_status"] is True
        assert result["backlog"]["user_status"] is True

        assert result["ratings"]["total"] == 1
        assert result["likes"]["total"] == 1
        assert result["listened"]["total"] == 1
        assert result["backlog"]["total"] == 1

    def test_returns_episode_statistics(self, session):
        user = _make_user(session, 6)
        episode = _make_episode(session, 300)

        _rate_episode(session, user.id, episode.id, 2)
        _like_episode(session, user.id, episode.id)
        _listen_episode(session, user.id, episode.id)
        _backlog_episode(session, user.id, episode.id)

        result = StatisticsService.get_entry_statistics(user, episode.id)

        assert result["ratings"]["user_status"] == 2
        assert result["likes"]["user_status"] is True
        assert result["listened"]["user_status"] is True
        assert result["backlog"]["user_status"] is True

        assert result["ratings"]["total"] == 1
        assert result["likes"]["total"] == 1
        assert result["listened"]["total"] == 1
        assert result["backlog"]["total"] == 1


    class TestGetUserEntryStatus:

        def test_returns_none_for_unknown_entry(self, session):
            user = _make_user(session, 10)

            result = StatisticsService.get_user_entry_status(user.id, 99999)

            assert result is None

        def test_returns_empty_status_for_album(self, session):
            user = _make_user(session, 11)
            album = _make_album(session, 400)

            result = StatisticsService.get_user_entry_status(user.id, album.id)

            assert result == {
                "rating": None,
                "liked": False,
                "listened": False,
                "backlog": False,
            }

        def test_returns_complete_status_for_album(self, session):
            user = _make_user(session, 12)
            album = _make_album(session, 401)

            _rate_album(session, user.id, album.id, 5)
            _like_album(session, user.id, album.id)
            _listen_album(session, user.id, album.id)
            _backlog_album(session, user.id, album.id)

            result = StatisticsService.get_user_entry_status(user.id, album.id)

            assert result == {
                "rating": 5,
                "liked": True,
                "listened": True,
                "backlog": True,
            }

        def test_returns_complete_status_for_single(self, session):
            user = _make_user(session, 13)
            single = _make_single(session, 500)

            _rate_single(session, user.id, single.id, 4)
            _like_single(session, user.id, single.id)
            _listen_single(session, user.id, single.id)
            _backlog_single(session, user.id, single.id)

            result = StatisticsService.get_user_entry_status(user.id, single.id)

            assert result == {
                "rating": 4,
                "liked": True,
                "listened": True,
                "backlog": True,
            }

        def test_returns_complete_status_for_episode(self, session):
            user = _make_user(session, 14)
            episode = _make_episode(session, 600)

            _rate_episode(session, user.id, episode.id, 3)
            _like_episode(session, user.id, episode.id)
            _listen_episode(session, user.id, episode.id)
            _backlog_episode(session, user.id, episode.id)

            result = StatisticsService.get_user_entry_status(user.id, episode.id)

            assert result == {
                "rating": 3,
                "liked": True,
                "listened": True,
                "backlog": True,
            }

        def test_only_rating_is_set(self, session):
            user = _make_user(session, 15)
            album = _make_album(session, 402)

            _rate_album(session, user.id, album.id, 2)

            result = StatisticsService.get_user_entry_status(user.id, album.id)

            assert result["rating"] == 2
            assert result["liked"] is False
            assert result["listened"] is False
            assert result["backlog"] is False

        def test_only_like_is_set(self, session):
            user = _make_user(session, 16)
            album = _make_album(session, 403)

            _like_album(session, user.id, album.id)

            result = StatisticsService.get_user_entry_status(user.id, album.id)

            assert result["rating"] is None
            assert result["liked"] is True
            assert result["listened"] is False
            assert result["backlog"] is False

        def test_only_listened_is_set(self, session):
            user = _make_user(session, 17)
            album = _make_album(session, 404)

            _listen_album(session, user.id, album.id)

            result = StatisticsService.get_user_entry_status(user.id, album.id)

            assert result["rating"] is None
            assert result["liked"] is False
            assert result["listened"] is True
            assert result["backlog"] is False

        def test_only_backlog_is_set(self, session):
            user = _make_user(session, 18)
            album = _make_album(session, 405)

            _backlog_album(session, user.id, album.id)

            result = StatisticsService.get_user_entry_status(user.id, album.id)

            assert result["rating"] is None
            assert result["liked"] is False
            assert result["listened"] is False
            assert result["backlog"] is True