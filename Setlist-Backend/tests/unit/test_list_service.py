import pytest

from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.models.lists.liked_lists import LikedLists
from app.models.lists.lists import Lists
from app.models.lists.lists_albums import ListsAlbums
from app.models.lists.lists_episodes import ListsEpisodes
from app.models.lists.lists_singles import ListsSingles
from app.models.users import Users
from app.services.list_service import ListService

SERVICE_MODULE = "app.services.list_service"


def _make_user(session, id, name="User", password="testpassword"):
    user = Users(id=id, name=f"{id}{name}", profile_picture="pfp.jpg", password=password,
                 email=f"user{id}@example.com", last_liked_index=0, last_liked_list_index=0)
    session.add(user)
    session.commit()
    return user


def _make_album(session, id, title="Album"):
    album = Albums(id=id, title=title, cover_medium="cover.jpg", artist="a", genre="g",
                    type="album", duration=1, release_date="2020", label="l")
    session.add(album)
    session.commit()
    return album


def _make_single(session, id, title="Single"):
    single = Singles(id=id, title=title, cover_medium="cover.jpg", artist="a", genre="g",
                      type="single", duration=1, release_date="2020", label="l")
    session.add(single)
    session.commit()
    return single


def _make_episode(session, id, title="Episode"):
    episode = Episodes(id=id, title=title, cover_medium="cover.jpg", artist="a", genre="g",
                        type="ep", duration=1, release_date="2020", label="l")
    session.add(episode)
    session.commit()
    return episode


def _make_list(session, id, creator_id, name="Test List", description="Desc"):
    entry_list = Lists(id=id, creator_id=creator_id, name=name, description=description)
    session.add(entry_list)
    session.commit()
    return entry_list


@pytest.fixture(autouse=True)
def app_context(app):
    with app.app_context():
        yield


class TestGetNewLists:
    def test_returns_lists_ordered_by_id_desc_with_metadata(self, session):
        creator = _make_user(session, 1)
        _make_list(session, 200, creator.id, name="First")
        _make_list(session, 201, creator.id, name="Second")

        result = ListService.get_new_lists(None)

        assert [item["id"] for item in result] == [201, 200]
        assert result[0]["name"] == "Second"
        assert result[0]["creator"] == creator.name
        assert result[0]["like_count"] == 0
        assert result[0]["like_status"] is False
        assert result[0]["preview_covers"] == []

    def test_like_status_true_for_liked_list(self, session):
        creator = _make_user(session, 2)
        liker = _make_user(session, 3)
        list_ = _make_list(session, 202, creator.id)

        session.add(LikedLists(list_id=list_.id, user_id=liker.id, rank=0))
        session.commit()

        result = ListService.get_new_lists(liker)

        assert result[0]["like_status"] is True
        assert result[0]["like_count"] == 1


class TestGetPopularLists:
    def test_orders_by_like_count_descending(self, session):
        creator = _make_user(session, 4)
        liker1 = _make_user(session, 5)
        liker2 = _make_user(session, 6)

        less_popular = _make_list(session, 203, creator.id, name="Less popular")
        more_popular = _make_list(session, 204, creator.id, name="More popular")

        session.add(LikedLists(list_id=more_popular.id, user_id=liker1.id, rank=0))
        session.add(LikedLists(list_id=more_popular.id, user_id=liker2.id, rank=0))
        session.add(LikedLists(list_id=less_popular.id, user_id=liker1.id, rank=1))
        session.commit()

        result = ListService.get_popular_lists(None)

        assert result[0]["id"] == more_popular.id
        assert result[0]["like_count"] == 2
        assert result[1]["id"] == less_popular.id
        assert result[1]["like_count"] == 1

    def test_returns_empty_list_when_no_likes(self, session):
        result = ListService.get_popular_lists(None)
        assert result == []


class TestCreateList:
    def test_creates_list_and_returns_dict(self, session):
        user = _make_user(session, 10)

        result = ListService.create_list(user, "My List", "My Description")

        assert result["name"] == "My List"
        assert result["description"] == "My Description"
        assert result["creator"] == user.name
        assert result["like_count"] == 0
        assert result["like_status"] is False
        assert result["preview_covers"] == []
        assert session.get(Lists, result["id"]) is not None


class TestDeleteList:
    def test_deletes_when_creator_matches(self, session):
        user = _make_user(session, 11)
        list_ = _make_list(session, 205, user.id)

        ListService.delete_list(user, list_.id)

        assert session.get(Lists, 205) is None

    def test_noop_when_creator_mismatches(self, session):
        creator = _make_user(session, 12)
        other = _make_user(session, 13)
        list_ = _make_list(session, 206, creator.id)

        ListService.delete_list(other, list_.id)

        assert session.get(Lists, 206) is not None

    def test_noop_when_list_not_found(self, session):
        user = _make_user(session, 14)
        ListService.delete_list(user, 99999)


class TestEditList:
    def test_updates_name_and_description(self, session):
        user = _make_user(session, 15)
        list_ = _make_list(session, 207, user.id, name="Old", description="Old desc")

        result = ListService.edit_list(user, list_.id, name="New", description="New desc")

        assert result.name == "New"
        assert result.description == "New desc"

    def test_returns_none_for_missing_list(self, session):
        user = _make_user(session, 16)
        result = ListService.edit_list(user, 99999, name="X")
        assert result is None

    def test_does_not_update_when_creator_mismatches(self, session):
        creator = _make_user(session, 17)
        other = _make_user(session, 18)
        list_ = _make_list(session, 208, creator.id, name="Original")

        ListService.edit_list(other, list_.id, name="Hacked")

        assert session.get(Lists, 208).name == "Original"


class TestAddToList:
    def test_adds_album_to_list(self, session):
        user = _make_user(session, 20)
        list_ = _make_list(session, 209, user.id)
        album = _make_album(session, 300)

        ListService.add_to_list(user, list_.id, album.id)

        relation = session.query(ListsAlbums).filter_by(list_id=list_.id, album_id=album.id).first()
        assert relation is not None

    def test_adds_single_to_list(self, session):
        user = _make_user(session, 21)
        list_ = _make_list(session, 210, user.id)
        single = _make_single(session, 301)

        ListService.add_to_list(user, list_.id, single.id)

        relation = session.query(ListsSingles).filter_by(list_id=list_.id, single_id=single.id).first()
        assert relation is not None

    def test_adds_episode_to_list(self, session):
        user = _make_user(session, 22)
        list_ = _make_list(session, 211, user.id)
        episode = _make_episode(session, 302)

        ListService.add_to_list(user, list_.id, episode.id)

        relation = session.query(ListsEpisodes).filter_by(list_id=list_.id, episode_id=episode.id).first()
        assert relation is not None

    def test_does_not_duplicate_album_in_list(self, session):
        user = _make_user(session, 23)
        list_ = _make_list(session, 212, user.id)
        album = _make_album(session, 303)

        ListService.add_to_list(user, list_.id, album.id)
        ListService.add_to_list(user, list_.id, album.id)

        count = session.query(ListsAlbums).filter_by(list_id=list_.id, album_id=album.id).count()
        assert count == 1

    def test_noop_if_list_not_owned_by_user(self, session):
        creator = _make_user(session, 24)
        other = _make_user(session, 25)
        list_ = _make_list(session, 213, creator.id)
        album = _make_album(session, 304)

        ListService.add_to_list(other, list_.id, album.id)

        assert session.query(ListsAlbums).count() == 0


class TestDeleteFromList:
    def test_removes_album_from_list(self, session):
        user = _make_user(session, 26)
        list_ = _make_list(session, 214, user.id)
        album = _make_album(session, 305)
        ListService.add_to_list(user, list_.id, album.id)

        ListService.delete_from_list(user, list_.id, album.id)

        assert session.query(ListsAlbums).filter_by(list_id=list_.id, album_id=album.id).first() is None

    def test_noop_if_not_in_list(self, session):
        user = _make_user(session, 27)
        list_ = _make_list(session, 215, user.id)
        album = _make_album(session, 306)

        ListService.delete_from_list(user, list_.id, album.id)

        assert session.query(ListsAlbums).count() == 0


class TestGetListContent:
    def test_returns_content_sorted_by_rank_descending(self, session):
        user = _make_user(session, 30)
        list_ = _make_list(session, 216, user.id)
        album = _make_album(session, 307, title="Album A")
        single = _make_single(session, 308, title="Single B")

        ListService.add_to_list(user, list_.id, album.id)
        ListService.add_to_list(user, list_.id, single.id)

        result = ListService.get_list_content(list_.id, page=1)

        assert result["list"]["id"] == list_.id
        assert result["list"]["creator"] == user.name
        ranks = [item["rank"] for item in result["content"]]
        assert ranks == sorted(ranks, reverse=True)
        assert len(result["content"]) == 2

    def test_returns_none_for_missing_list(self, session):
        result = ListService.get_list_content(99999, page=1)
        assert result is None


class TestPreviewCovers:
    def test_returns_at_most_three_covers(self, session):
        user = _make_user(session, 31)
        list_ = _make_list(session, 217, user.id)

        for i in range(4):
            album = _make_album(session, 400 + i, title=f"Album {i}")
            ListService.add_to_list(user, list_.id, album.id)

        covers = ListService.get_preview_covers(list_)

        assert len(covers) == 3

    def test_returns_empty_list_when_list_is_empty(self, session):
        user = _make_user(session, 32)
        list_ = _make_list(session, 218, user.id)

        covers = ListService.get_preview_covers(list_)

        assert covers == []


class TestLikeUnlikeList:
    def test_likes_list(self, session):
        creator = _make_user(session, 33)
        liker = _make_user(session, 34)
        list_ = _make_list(session, 219, creator.id)

        ListService.like_list(liker, list_.id)

        liked = session.query(LikedLists).filter_by(user_id=liker.id, list_id=list_.id).first()
        assert liked is not None
        assert liker.last_liked_list_index == 1

    def test_like_noop_if_list_not_found(self, session):
        liker = _make_user(session, 35)

        ListService.like_list(liker, 99999)

        assert session.query(LikedLists).count() == 0
        assert liker.last_liked_list_index == 0

    def test_unlikes_list(self, session):
        creator = _make_user(session, 36)
        liker = _make_user(session, 37)
        list_ = _make_list(session, 220, creator.id)
        ListService.like_list(liker, list_.id)

        ListService.unlike_list(liker, list_.id)

        assert session.query(LikedLists).filter_by(user_id=liker.id, list_id=list_.id).first() is None

    def test_unlike_noop_if_not_liked(self, session):
        liker = _make_user(session, 38)
        ListService.unlike_list(liker, 99999)