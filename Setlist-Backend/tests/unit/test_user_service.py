import pytest

from app.models.users import Users

from app.models.entries.albums import Albums
from app.models.entries.singles import Singles
from app.models.entries.episodes import Episodes

from app.models.lists.lists import Lists
from app.models.lists.liked_lists import LikedLists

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

from app.services.users_service import UsersService

SERVICE_MODULE = "app.services.users_service"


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
        release_date="2024",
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
        release_date="2024",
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
        release_date="2024",
        label="Label",
    )
    session.add(episode)
    session.commit()
    return episode


def _make_list(session, id, creator_id, name="Test List", description="Description"):
    entry_list = Lists(
        id=id,
        creator_id=creator_id,
        name=name,
        description=description,
    )
    session.add(entry_list)
    session.commit()
    return entry_list


def _like_album(session, user_id, album_id, rank=0):
    session.add(
        LikedAlbums(
            user_id=user_id,
            album_id=album_id,
            rank=rank,
        )
    )
    session.commit()


def _like_single(session, user_id, single_id, rank=0):
    session.add(
        LikedSingles(
            user_id=user_id,
            single_id=single_id,
            rank=rank,
        )
    )
    session.commit()


def _like_episode(session, user_id, episode_id, rank=0):
    session.add(
        LikedEpisodes(
            user_id=user_id,
            episode_id=episode_id,
            rank=rank,
        )
    )
    session.commit()


def _listen_album(session, user_id, album_id, rank=0):
    session.add(
        ListenedToAlbums(
            user_id=user_id,
            album_id=album_id,
            rank=rank,
        )
    )
    session.commit()


def _listen_single(session, user_id, single_id, rank=0):
    session.add(
        ListenedToSingles(
            user_id=user_id,
            single_id=single_id,
            rank=rank,
        )
    )
    session.commit()


def _listen_episode(session, user_id, episode_id, rank=0):
    session.add(
        ListenedToEpisodes(
            user_id=user_id,
            episode_id=episode_id,
            rank=rank,
        )
    )
    session.commit()


def _backlog_album(session, user_id, album_id, rank=0):
    session.add(
        BacklogsAlbums(
            user_id=user_id,
            album_id=album_id,
            rank=rank,
        )
    )
    session.commit()


def _backlog_single(session, user_id, single_id, rank=0):
    session.add(
        BacklogsSingles(
            user_id=user_id,
            single_id=single_id,
            rank=rank,
        )
    )
    session.commit()


def _backlog_episode(session, user_id, episode_id, rank=0):
    session.add(
        BacklogsEpisodes(
            user_id=user_id,
            episode_id=episode_id,
            rank=rank,
        )
    )
    session.commit()


def _rate_album(session, user_id, album_id, rating, rank=0):
    session.add(
        RatingsAlbums(
            user_id=user_id,
            album_id=album_id,
            rating=rating,
            rank=rank,
        )
    )
    session.commit()


def _rate_single(session, user_id, single_id, rating, rank=0):
    session.add(
        RatingsSingles(
            user_id=user_id,
            single_id=single_id,
            rating=rating,
            rank=rank,
        )
    )
    session.commit()


def _rate_episode(session, user_id, episode_id, rating, rank=0):
    session.add(
        RatingsEpisodes(
            user_id=user_id,
            episode_id=episode_id,
            rating=rating,
            rank=rank,
        )
    )
    session.commit()


def _like_list(session, user_id, list_id, rank=0):
    session.add(
        LikedLists(
            user_id=user_id,
            list_id=list_id,
            rank=rank,
        )
    )
    session.commit()


@pytest.fixture(autouse=True)
def app_context(app):
    with app.app_context():
        yield



class TestGetUserInformation:

    def test_returns_user_information(self, session):
        user = _make_user(
            session,
            1,
            name="Max"
        )

        result = UsersService.get_user_information(user)

        assert result["user_id"] == user.id
        assert result["username"] == "1Max"
        assert result["email"] == user.email
        assert result["profile_picture"] == "pfp.jpg"



class TestGetAllLists:

    def test_returns_empty_list_when_user_is_none(self):
        result = UsersService.get_all_lists(None)

        assert result == []

    def test_returns_users_lists_sorted_by_name(self, session):
        user = _make_user(session, 2)

        _make_list(
            session,
            100,
            user.id,
            name="Zebra List"
        )

        _make_list(
            session,
            101,
            user.id,
            name="Alpha List"
        )

        result = UsersService.get_all_lists(user)

        assert len(result) == 2

        assert result[0]["name"] == "Alpha List"
        assert result[1]["name"] == "Zebra List"

    def test_returns_list_metadata(self, session):
        user = _make_user(session, 3)

        list_ = _make_list(
            session,
            102,
            user.id,
            name="My List",
            description="My Description"
        )

        result = UsersService.get_all_lists(user)

        assert result[0]["id"] == list_.id
        assert result[0]["name"] == "My List"
        assert result[0]["description"] == "My Description"
        assert result[0]["creator"] == user.name
        assert result[0]["creator_pfp"] == user.profile_picture
        assert result[0]["like_count"] == 0
        assert result[0]["like_status"] is False

    def test_returns_like_status_true_when_user_liked_list(self, session):
        user = _make_user(session, 4)

        list_ = _make_list(
            session,
            103,
            user.id
        )

        _like_list(
            session,
            user.id,
            list_.id
        )

        result = UsersService.get_all_lists(user)

        assert result[0]["like_count"] == 1
        assert result[0]["like_status"] is True

    def test_does_not_return_lists_from_other_users(self, session):
        user = _make_user(session, 5)
        other = _make_user(session, 6)

        _make_list(
            session,
            104,
            other.id,
            name="Other List"
        )

        result = UsersService.get_all_lists(user)

        assert result == []


class TestGetAllLikedEntries:

    def test_returns_empty_list_when_user_has_no_likes(self, session):
        user = _make_user(session, 10)

        result = UsersService.get_all_liked_entries(user)

        assert result == []

    def test_returns_liked_album(self, session):
        user = _make_user(session, 11)
        album = _make_album(session, 200, title="Liked Album")

        _like_album(
            session,
            user.id,
            album.id,
            rank=5
        )

        result = UsersService.get_all_liked_entries(user)

        assert len(result) == 1
        assert result[0]["id"] == album.id
        assert result[0]["title"] == "Liked Album"

    def test_returns_liked_single(self, session):
        user = _make_user(session, 12)
        single = _make_single(session, 201, title="Liked Single")

        _like_single(
            session,
            user.id,
            single.id,
            rank=5
        )

        result = UsersService.get_all_liked_entries(user)

        assert len(result) == 1
        assert result[0]["id"] == single.id
        assert result[0]["title"] == "Liked Single"

    def test_returns_liked_episode(self, session):
        user = _make_user(session, 13)
        episode = _make_episode(session, 202, title="Liked Episode")

        _like_episode(
            session,
            user.id,
            episode.id,
            rank=5
        )

        result = UsersService.get_all_liked_entries(user)

        assert len(result) == 1
        assert result[0]["id"] == episode.id
        assert result[0]["title"] == "Liked Episode"

    def test_orders_liked_entries_by_rank_descending(self, session):
        user = _make_user(session, 14)

        album = _make_album(session, 203, title="Low Rank")
        single = _make_single(session, 204, title="High Rank")

        _like_album(
            session,
            user.id,
            album.id,
            rank=1
        )

        _like_single(
            session,
            user.id,
            single.id,
            rank=10
        )

        result = UsersService.get_all_liked_entries(user)

        assert result[0]["id"] == single.id
        assert result[1]["id"] == album.id


class TestGetAllListenedEntries:

    def test_returns_empty_list_when_user_has_no_listened_entries(self, session):
        user = _make_user(session, 20)

        result = UsersService.get_all_listened_entries(user)

        assert result == []

    def test_returns_listened_album(self, session):
        user = _make_user(session, 21)

        album = _make_album(
            session,
            300,
            title="Listened Album"
        )

        _listen_album(
            session,
            user.id,
            album.id
        )

        result = UsersService.get_all_listened_entries(user)

        assert len(result) == 1
        assert result[0]["id"] == album.id
        assert result[0]["title"] == "Listened Album"

    def test_returns_listened_single(self, session):
        user = _make_user(session, 22)

        single = _make_single(
            session,
            301,
            title="Listened Single"
        )

        _listen_single(
            session,
            user.id,
            single.id
        )

        result = UsersService.get_all_listened_entries(user)

        assert len(result) == 1
        assert result[0]["id"] == single.id
        assert result[0]["title"] == "Listened Single"

    def test_returns_listened_episode(self, session):
        user = _make_user(session, 23)

        episode = _make_episode(
            session,
            302,
            title="Listened Episode"
        )

        _listen_episode(
            session,
            user.id,
            episode.id
        )

        result = UsersService.get_all_listened_entries(user)

        assert len(result) == 1
        assert result[0]["id"] == episode.id
        assert result[0]["title"] == "Listened Episode"

    def test_orders_listened_entries_by_rank_descending(self, session):
        user = _make_user(session, 24)

        album = _make_album(session, 303, title="Low Rank")
        episode = _make_episode(session, 304, title="High Rank")

        _listen_album(
            session,
            user.id,
            album.id,
            rank=1
        )

        _listen_episode(
            session,
            user.id,
            episode.id,
            rank=10
        )

        result = UsersService.get_all_listened_entries(user)

        assert result[0]["id"] == episode.id
        assert result[1]["id"] == album.id


class TestGetAllBacklogsEntries:

    def test_returns_empty_list_when_user_has_no_backlogs(self, session):
        user = _make_user(session, 30)

        result = UsersService.get_all_backlogs_entries(user)

        assert result == []

    def test_returns_backlog_album(self, session):
        user = _make_user(session, 31)

        album = _make_album(
            session,
            400,
            title="Backlog Album"
        )

        _backlog_album(
            session,
            user.id,
            album.id
        )

        result = UsersService.get_all_backlogs_entries(user)

        assert len(result) == 1
        assert result[0]["id"] == album.id
        assert result[0]["title"] == "Backlog Album"

    def test_returns_backlog_single(self, session):
        user = _make_user(session, 32)

        single = _make_single(
            session,
            401,
            title="Backlog Single"
        )

        _backlog_single(
            session,
            user.id,
            single.id
        )

        result = UsersService.get_all_backlogs_entries(user)

        assert len(result) == 1
        assert result[0]["id"] == single.id
        assert result[0]["title"] == "Backlog Single"

    def test_returns_backlog_episode(self, session):
        user = _make_user(session, 33)

        episode = _make_episode(
            session,
            402,
            title="Backlog Episode"
        )

        _backlog_episode(
            session,
            user.id,
            episode.id
        )

        result = UsersService.get_all_backlogs_entries(user)

        assert len(result) == 1
        assert result[0]["id"] == episode.id
        assert result[0]["title"] == "Backlog Episode"

    def test_orders_backlogs_by_rank_descending(self, session):
        user = _make_user(session, 34)

        album = _make_album(
            session,
            403,
            title="Low Rank"
        )

        single = _make_single(
            session,
            404,
            title="High Rank"
        )

        _backlog_album(
            session,
            user.id,
            album.id,
            rank=1
        )

        _backlog_single(
            session,
            user.id,
            single.id,
            rank=10
        )

        result = UsersService.get_all_backlogs_entries(user)

        assert result[0]["id"] == single.id
        assert result[1]["id"] == album.id


class TestGetAllRatedEntries:

    def test_returns_empty_list_when_user_has_no_ratings(self, session):
        user = _make_user(session, 40)

        result = UsersService.get_all_rated_entries(user)

        assert result == []

    def test_returns_rated_album_with_user_status(self, session):
        user = _make_user(session, 41)

        album = _make_album(
            session,
            500,
            title="Rated Album"
        )

        _rate_album(
            session,
            user.id,
            album.id,
            rating=5
        )

        result = UsersService.get_all_rated_entries(user)

        assert len(result) == 1
        assert result[0]["id"] == album.id
        assert result[0]["title"] == "Rated Album"

        assert result[0]["user_status"]["rating"] == 5
        assert result[0]["user_status"]["liked"] is False
        assert result[0]["user_status"]["listened"] is False
        assert result[0]["user_status"]["backlog"] is False

    def test_returns_rated_single_with_user_status(self, session):
        user = _make_user(session, 42)

        single = _make_single(
            session,
            501,
            title="Rated Single"
        )

        _rate_single(
            session,
            user.id,
            single.id,
            rating=4
        )

        result = UsersService.get_all_rated_entries(user)

        assert len(result) == 1
        assert result[0]["id"] == single.id
        assert result[0]["user_status"]["rating"] == 4

    def test_returns_rated_episode_with_user_status(self, session):
        user = _make_user(session, 43)

        episode = _make_episode(
            session,
            502,
            title="Rated Episode"
        )

        _rate_episode(
            session,
            user.id,
            episode.id,
            rating=3
        )

        result = UsersService.get_all_rated_entries(user)

        assert len(result) == 1
        assert result[0]["id"] == episode.id
        assert result[0]["user_status"]["rating"] == 3

    def test_orders_rated_entries_by_rank_descending(self, session):
        user = _make_user(session, 44)

        album = _make_album(
            session,
            503,
            title="Low Rank"
        )

        single = _make_single(
            session,
            504,
            title="High Rank"
        )

        _rate_album(
            session,
            user.id,
            album.id,
            rating=2,
            rank=1
        )

        _rate_single(
            session,
            user.id,
            single.id,
            rating=5,
            rank=10
        )

        result = UsersService.get_all_rated_entries(user)

        assert result[0]["id"] == single.id
        assert result[1]["id"] == album.id


class TestGetUserRating:

    def test_returns_empty_distribution_without_ratings(self, session):
        user = _make_user(session, 50)

        result = UsersService.get_user_rating(user)

        assert result["distribution"] == {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0,
        }

        assert result["total_rated"] == 0

    def test_counts_album_ratings(self, session):
        user = _make_user(session, 51)

        album = _make_album(
            session,
            600
        )

        _rate_album(
            session,
            user.id,
            album.id,
            rating=5
        )

        result = UsersService.get_user_rating(user)

        assert result["distribution"][5] == 1
        assert result["total_rated"] == 1

    def test_counts_all_entry_types(self, session):
        user = _make_user(session, 52)

        album = _make_album(session, 601)
        single = _make_single(session, 602)
        episode = _make_episode(session, 603)

        _rate_album(
            session,
            user.id,
            album.id,
            rating=5
        )

        _rate_single(
            session,
            user.id,
            single.id,
            rating=3
        )

        _rate_episode(
            session,
            user.id,
            episode.id,
            rating=1
        )

        result = UsersService.get_user_rating(user)

        assert result["distribution"][1] == 1
        assert result["distribution"][3] == 1
        assert result["distribution"][5] == 1

        assert result["total_rated"] == 3

    def test_counts_multiple_same_ratings(self, session):
        user = _make_user(session, 53)

        album1 = _make_album(session, 604)
        album2 = _make_album(session, 605)

        _rate_album(
            session,
            user.id,
            album1.id,
            rating=4
        )

        _rate_album(
            session,
            user.id,
            album2.id,
            rating=4
        )

        result = UsersService.get_user_rating(user)

        assert result["distribution"][4] == 2
        assert result["total_rated"] == 2


class TestGetAllLikedLists:

    def test_returns_empty_list_when_user_has_no_liked_lists(self, session):
        user = _make_user(session, 60)

        result = UsersService.get_all_liked_lists(user)

        assert result == []

    def test_returns_liked_list(self, session):
        creator = _make_user(
            session,
            61,
            name="Creator"
        )

        user = _make_user(
            session,
            62,
            name="Liker"
        )

        list_ = _make_list(
            session,
            700,
            creator.id,
            name="My List"
        )

        _like_list(
            session,
            user.id,
            list_.id
        )

        result = UsersService.get_all_liked_lists(user)

        assert len(result) == 1

        assert result[0]["id"] == list_.id
        assert result[0]["name"] == "My List"
        assert result[0]["description"] == "Description"

        assert result[0]["creator"] == creator.name
        assert result[0]["creator_pfp"] == creator.profile_picture

        assert result[0]["like_count"] == 1
        assert result[0]["like_status"] is True

    def test_orders_liked_lists_by_rank_descending(self, session):
        creator = _make_user(session, 63)

        user = _make_user(session, 64)

        low_rank = _make_list(
            session,
            701,
            creator.id,
            name="Low"
        )

        high_rank = _make_list(
            session,
            702,
            creator.id,
            name="High"
        )

        _like_list(
            session,
            user.id,
            low_rank.id,
            rank=1
        )

        _like_list(
            session,
            user.id,
            high_rank.id,
            rank=10
        )

        result = UsersService.get_all_liked_lists(user)

        assert result[0]["id"] == high_rank.id
        assert result[1]["id"] == low_rank.id

    def test_skips_missing_lists(self, session):
        user = _make_user(session, 65)

        _like_list(
            session,
            user.id,
            99999
        )

        result = UsersService.get_all_liked_lists(user)

        assert result == []


class TestGetUserStatistics:

    def test_returns_empty_statistics_for_new_user(self, session):
        user = _make_user(session, 70)

        result = UsersService.get_user_statistics(user)

        assert result["liked"] == 0
        assert result["listened"] == 0
        assert result["backlog"] == 0
        assert result["lists"] == 0

        assert result["ratings"]["distribution"] == {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0,
        }

        assert result["ratings"]["total_rated"] == 0

    def test_counts_liked_entries(self, session):
        user = _make_user(session, 71)

        album = _make_album(session, 800)
        single = _make_single(session, 801)
        episode = _make_episode(session, 802)

        _like_album(
            session,
            user.id,
            album.id
        )

        _like_single(
            session,
            user.id,
            single.id
        )

        _like_episode(
            session,
            user.id,
            episode.id
        )

        result = UsersService.get_user_statistics(user)

        assert result["liked"] == 3

    def test_counts_listened_entries(self, session):
        user = _make_user(session, 72)

        album = _make_album(session, 803)
        single = _make_single(session, 804)
        episode = _make_episode(session, 805)

        _listen_album(
            session,
            user.id,
            album.id
        )

        _listen_single(
            session,
            user.id,
            single.id
        )

        _listen_episode(
            session,
            user.id,
            episode.id
        )

        result = UsersService.get_user_statistics(user)

        assert result["listened"] == 3

    def test_counts_backlog_entries(self, session):
        user = _make_user(session, 73)

        album = _make_album(session, 806)
        single = _make_single(session, 807)
        episode = _make_episode(session, 808)

        _backlog_album(
            session,
            user.id,
            album.id
        )

        _backlog_single(
            session,
            user.id,
            single.id
        )

        _backlog_episode(
            session,
            user.id,
            episode.id
        )

        result = UsersService.get_user_statistics(user)

        assert result["backlog"] == 3

    def test_counts_created_lists(self, session):
        user = _make_user(session, 74)

        _make_list(
            session,
            900,
            user.id
        )

        _make_list(
            session,
            901,
            user.id
        )

        result = UsersService.get_user_statistics(user)

        assert result["lists"] == 2

    def test_returns_rating_statistics(self, session):
        user = _make_user(session, 75)

        album = _make_album(session, 809)
        single = _make_single(session, 810)
        episode = _make_episode(session, 811)

        _rate_album(
            session,
            user.id,
            album.id,
            rating=5
        )

        _rate_single(
            session,
            user.id,
            single.id,
            rating=4
        )

        _rate_episode(
            session,
            user.id,
            episode.id,
            rating=3
        )

        result = UsersService.get_user_statistics(user)

        assert result["ratings"]["total_rated"] == 3

        assert result["ratings"]["distribution"][3] == 1
        assert result["ratings"]["distribution"][4] == 1
        assert result["ratings"]["distribution"][5] == 1

    def test_returns_complete_user_statistics(self, session):
        user = _make_user(session, 76)

        album = _make_album(session, 812)
        list_ = _make_list(
            session,
            902,
            user.id
        )

        _like_album(
            session,
            user.id,
            album.id
        )

        _listen_album(
            session,
            user.id,
            album.id
        )

        _backlog_album(
            session,
            user.id,
            album.id
        )

        _rate_album(
            session,
            user.id,
            album.id,
            rating=5
        )

        result = UsersService.get_user_statistics(user)

        assert result["liked"] == 1
        assert result["listened"] == 1
        assert result["backlog"] == 1
        assert result["lists"] == 1

        assert result["ratings"]["total_rated"] == 1
        assert result["ratings"]["distribution"][5] == 1

