from unittest.mock import patch

import pytest

from app.models.comments.album_comments import AlbumComments
from app.models.comments.episode_comments import EpisodeComments
from app.models.comments.liked_album_comments import LikedAlbumComments
from app.models.comments.liked_episode_comments import LikedEpisodeComments
from app.models.comments.liked_list_comments import LikedListComments
from app.models.comments.liked_single_comments import LikedSingleComments
from app.models.comments.list_comments import ListComments
from app.models.comments.single_comments import SingleComments
from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.models.lists.lists import Lists
from app.models.users import Users
from app.services.comment_service import CommentService

SERVICE_MODULE = "app.services.comment_service"


def _make_user(session, id, name="User", profile_picture="pfp.jpg", password="testpassword"):
    user = Users(id=id, name=f"{name}{id}", profile_picture=profile_picture, password=password,
                 email=f"user{id}@example.com")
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


def _make_list(session, id, creator_id, name="Test List"):
    entry_list = Lists(id=id, creator_id=creator_id, name=name)
    session.add(entry_list)
    session.commit()
    return entry_list


@pytest.fixture
def fake_stats():
    """Fixt den Rückgabewert von StatisticsService.get_user_entry_status,
    damit Kommentar-Abfragen nicht von einer weiteren, ungetesteten
    Abhängigkeit abhängen."""
    with patch(f"{SERVICE_MODULE}.StatisticsService.get_user_entry_status",
               return_value={"rating": None, "liked": False, "listened": False, "backlog": False}) as mocked:
        yield mocked


@pytest.fixture(autouse=True)
def app_context(app):
    with app.app_context():
        yield


class TestGetAllComments:
    def test_returns_album_comments(self, session, fake_stats):
        creator = _make_user(session, 1)
        album = _make_album(session, 100)
        session.add(AlbumComments(album_id=album.id, creator_id=creator.id, text="Nice album"))
        session.commit()

        result = CommentService.get_all_comments(None, 100)

        assert len(result) == 1
        assert result[0]["text"] == "Nice album"
        assert result[0]["creator"] == creator.name
        assert result[0]["like_count"] == 0
        assert result[0]["like_status"] is False

    def test_returns_single_comments(self, session, fake_stats):
        creator = _make_user(session, 2)
        single = _make_single(session, 101)
        session.add(SingleComments(single_id=single.id, creator_id=creator.id, text="Nice single"))
        session.commit()

        result = CommentService.get_all_comments(None, 101)

        assert len(result) == 1
        assert result[0]["text"] == "Nice single"

    def test_returns_episode_comments(self, session, fake_stats):
        creator = _make_user(session, 3)
        episode = _make_episode(session, 102)
        session.add(EpisodeComments(episode_id=episode.id, creator_id=creator.id, text="Nice ep"))
        session.commit()

        result = CommentService.get_all_comments(None, 102)

        assert len(result) == 1
        assert result[0]["text"] == "Nice ep"

    def test_returns_list_comments(self, session):
        creator = _make_user(session, 4)
        entry_list = _make_list(session, 103, creator.id)
        session.add(ListComments(list_id=entry_list.id, creator_id=creator.id, text="Nice list"))
        session.commit()

        result = CommentService.get_all_comments(None, 103)

        assert len(result) == 1
        assert result[0]["text"] == "Nice list"
        assert result[0]["creator"] == creator.name

    def test_returns_none_for_unknown_entry(self, session):
        result = CommentService.get_all_comments(None, 99999)
        assert result is None

    def test_like_status_true_when_user_liked(self, session, fake_stats):
        creator = _make_user(session, 5)
        liker = _make_user(session, 6)
        album = _make_album(session, 104)
        comment = AlbumComments(album_id=album.id, creator_id=creator.id, text="Text")
        session.add(comment)
        session.commit()
        session.refresh(comment)

        session.add(LikedAlbumComments(user_id=liker.id, album_comments_id=comment.id))
        session.commit()

        result = CommentService.get_all_comments(liker, 104)

        assert result[0]["like_count"] == 1
        assert result[0]["like_status"] is True


class TestPostNewComment:
    def test_creates_album_comment_and_returns_dict(self, session):
        user = _make_user(session, 10)
        album = _make_album(session, 200)

        result = CommentService.post_new_comment(user, 200, "Great record")

        assert result is not None
        assert result["text"] == "Great record"
        assert result["creator"] == user.name
        assert result["like_count"] == 0
        assert result["like_status"] is False

        stored = session.query(AlbumComments).filter_by(album_id=200).first()
        assert stored is not None
        assert stored.text == "Great record"

    def test_creates_single_comment_but_returns_none(self, session):

        user = _make_user(session, 11)
        single = _make_single(session, 201)

        result = CommentService.post_new_comment(user, 201, "Nice track")

        assert result is None
        stored = session.query(SingleComments).filter_by(single_id=201).first()
        assert stored is not None
        assert stored.text == "Nice track"

    def test_creates_episode_comment_but_returns_none(self, session):
        user = _make_user(session, 12)
        episode = _make_episode(session, 202)

        result = CommentService.post_new_comment(user, 202, "Cool episode")

        assert result is None
        stored = session.query(EpisodeComments).filter_by(episode_id=202).first()
        assert stored is not None

    def test_creates_list_comment_but_returns_none(self, session):
        user = _make_user(session, 13)
        entry_list = _make_list(session, 203, user.id)

        result = CommentService.post_new_comment(user, 203, "Cool list")

        assert result is None
        stored = session.query(ListComments).filter_by(list_id=203).first()
        assert stored is not None

    def test_missing_content_for_single_returns_error_marker(self, session):
        user = _make_user(session, 14)
        _make_single(session, 204)

        result = CommentService.post_new_comment(user, 204, None)

        assert result == {'Missing content for Comment'}
        assert session.query(SingleComments).filter_by(single_id=204).count() == 0

    def test_returns_none_for_unknown_entry(self, session):
        user = _make_user(session, 15)
        result = CommentService.post_new_comment(user, 99999, "Text")
        assert result is None


class TestDeleteComment:
    def test_deletes_comment_when_creator_matches(self, session):
        creator = _make_user(session, 20)
        album = _make_album(session, 300)
        comment = AlbumComments(album_id=album.id, creator_id=creator.id, text="Text")
        session.add(comment)
        session.commit()
        session.refresh(comment)

        CommentService.delete_comment(creator, 300, comment.id)

        assert session.get(AlbumComments, comment.id) is None

    def test_does_not_delete_when_creator_mismatch(self, session):
        creator = _make_user(session, 21)
        other_user = _make_user(session, 22)
        album = _make_album(session, 301)
        comment = AlbumComments(album_id=album.id, creator_id=creator.id, text="Text")
        session.add(comment)
        session.commit()
        session.refresh(comment)

        CommentService.delete_comment(other_user, 301, comment.id)

        assert session.get(AlbumComments, comment.id) is not None

    def test_does_nothing_when_comment_not_found(self, session):
        user = _make_user(session, 23)
        CommentService.delete_comment(user, 999, 999)



class TestLikeUnlikeComment:
    def test_likes_album_comment(self, session):
        creator = _make_user(session, 30)
        liker = _make_user(session, 31)
        album = _make_album(session, 400)
        comment = AlbumComments(album_id=album.id, creator_id=creator.id, text="Text")
        session.add(comment)
        session.commit()
        session.refresh(comment)

        CommentService.like_comment(liker, 400, comment.id)

        like = session.query(LikedAlbumComments).filter_by(
            user_id=liker.id, album_comments_id=comment.id
        ).first()
        assert like is not None

    def test_duplicate_like_is_not_prevented_due_to_id_mismatch_bug(self, session):

        creator = _make_user(session, 32)
        liker = _make_user(session, 33)
        album = _make_album(session, 401)
        comment = AlbumComments(album_id=album.id, creator_id=creator.id, text="Text")
        session.add(comment)
        session.commit()
        session.refresh(comment)

        CommentService.like_comment(liker, 401, comment.id)
        CommentService.like_comment(liker, 401, comment.id)

        count = session.query(LikedAlbumComments).filter_by(
            user_id=liker.id, album_comments_id=comment.id
        ).count()
        assert count == 2

    def test_like_does_nothing_if_comment_not_found(self, session):
        liker = _make_user(session, 34)
        _make_album(session, 402)

        CommentService.like_comment(liker, 402, 99999)

        assert session.query(LikedAlbumComments).count() == 0

    def test_unlikes_album_comment(self, session):
        creator = _make_user(session, 35)
        liker = _make_user(session, 36)
        album = _make_album(session, 403)
        comment = AlbumComments(album_id=album.id, creator_id=creator.id, text="Text")
        session.add(comment)
        session.commit()
        session.refresh(comment)

        CommentService.like_comment(liker, 403, comment.id)
        CommentService.unlike_comment(liker, 403, comment.id)

        like = session.query(LikedAlbumComments).filter_by(
            user_id=liker.id, album_comments_id=comment.id
        ).first()
        assert like is None

    def test_unlike_does_nothing_if_not_liked(self, session):
        liker = _make_user(session, 37)
        CommentService.unlike_comment(liker, 99999, 99999)


class TestGetMostLikedComments:
    def test_orders_by_like_count_descending(self, session):
        creator = _make_user(session, 40)
        liker1 = _make_user(session, 41)
        liker2 = _make_user(session, 42)
        album = _make_album(session, 500)

        less_liked = AlbumComments(album_id=album.id, creator_id=creator.id, text="Less liked")
        more_liked = AlbumComments(album_id=album.id, creator_id=creator.id, text="More liked")
        session.add_all([less_liked, more_liked])
        session.commit()
        session.refresh(less_liked)
        session.refresh(more_liked)

        session.add(LikedAlbumComments(user_id=liker1.id, album_comments_id=more_liked.id))
        session.add(LikedAlbumComments(user_id=liker2.id, album_comments_id=more_liked.id))
        session.add(LikedAlbumComments(user_id=liker1.id, album_comments_id=less_liked.id))
        session.commit()

        result = CommentService.get_most_liked_comments(None)

        assert result[0]["text"] == "More liked"
        assert result[0]["like_count"] == 2
        assert result[1]["text"] == "Less liked"
        assert result[1]["like_count"] == 1

    def test_like_status_false_when_no_user(self, session):
        creator = _make_user(session, 43)
        album = _make_album(session, 501)
        comment = AlbumComments(album_id=album.id, creator_id=creator.id, text="Text")
        session.add(comment)
        session.commit()

        result = CommentService.get_most_liked_comments(None)

        assert all(item["like_status"] is False for item in result)

    def test_returns_empty_list_when_no_comments(self, session):
        result = CommentService.get_most_liked_comments(None)
        assert result == []