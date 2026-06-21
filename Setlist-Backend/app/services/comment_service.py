import requests
from app.extensions import db
from flask import current_app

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
from app.services.entry_service import EntryService
from app.services.statistics_service import StatisticsService


# -------------------------------------------------------------------------------------
# get comments, their status and likes of entry
# -------------------------------------------------------------------------------------

def _get_comment_album(user, album_id):
    comments = (db.session.query(AlbumComments).filter(AlbumComments.album_id == album_id).all())

    results = []

    for comment in comments:

        creator = db.session.get(Users, comment.creator_id)
        creator_name = creator.name
        creator_pfp = creator.profile_picture
        creator_stats = StatisticsService.get_user_entry_status(comment.creator_id, album_id)

        like_count = (db.session.query(LikedAlbumComments).filter(LikedAlbumComments.album_comments_id == comment.id).count())

        liked = (db.session.query(LikedAlbumComments).filter(LikedAlbumComments.album_comments_id == comment.id,LikedAlbumComments.user_id == user.id).first()
        is not None
        )

        results.append({
            "id": comment.id,
            "creator": creator_name,
            "creator_pfp": creator_pfp,

            "creator_rating": creator_stats["rating"],
            "creator_liked": creator_stats["liked"],
            "creator_listened": creator_stats["listened"],
            "creator_backlog": creator_stats["backlog"],

            "text": comment.text,
            "like_count": like_count,
            "like_status": liked
        })
    return results

def _get_comment_single(user, single_id):
    comments = (db.session.query(SingleComments).filter(SingleComments.single_id == single_id).all())

    creator = db.session.get(Users, comments.creator_id)
    creator_name = creator.name
    creator_pfp = creator.profile_picture

    results = []

    for comment in comments:
        like_count = (db.session.query(LikedSingleComments).filter(LikedSingleComments.single_comments_id == comment.id).count())

        liked = (db.session.query(LikedSingleComments).filter(LikedSingleComments.single_comments_id == comment.id,LikedSingleComments.user_id == user.id).first()
        is not None
        )

        results.append({
            "id": comment.id,
            "creator": creator_name,
            "creator_pfp": creator_pfp,
            "text": comment.text,
            "like_count": like_count,
            "like_status": liked
        })
    return results


def _get_comment_episode(user, episode_id):
    comments = (db.session.query(EpisodeComments).filter(EpisodeComments.episode_id == episode_id).all())

    creator = db.session.get(Users, comments.creator_id)
    creator_name = creator.name
    creator_pfp = creator.profile_picture

    results = []

    for comment in comments:
        like_count = (
            db.session.query(LikedEpisodeComments).filter(LikedEpisodeComments.episode_comments_id == comment.id).count())

        liked = (db.session.query(LikedEpisodeComments).filter(LikedEpisodeComments.episode_comments_id == comment.id,LikedEpisodeComments.user_id == user.id).first()
                 is not None
                 )

        results.append({
            "id": comment.id,
            "creator": creator_name,
            "creator_pfp": creator_pfp,
            "text": comment.text,
            "like_count": like_count,
            "like_status": liked
        })
    return results

def _get_comment_list(user, list_id):
    comments = (db.session.query(ListComments).filter(ListComments.list_id == list_id).all())

    creator = db.session.get(Users, comments.creator_id)
    creator_name = creator.name
    creator_pfp = creator.profile_picture

    results = []

    for comment in comments:
        like_count = (
            db.session.query(LikedListComments).filter(LikedListComments.comment_id == comment.id).count())

        liked = (db.session.query(LikedListComments).filter(LikedListComments.comment_id == comment.id,LikedListComments.user_id == user.id).first()
                 is not None
                 )

        results.append({
            "id": comment.id,
            "creator": creator_name,
            "creator_pfp": creator_pfp,
            "text": comment.text,
            "like_count": like_count,
            "like_status": liked
        })
    return results


# -------------------------------------------------------------------------------------
# post comment
# -------------------------------------------------------------------------------------

def _comment_album(user, entry_id, content):
    if content is not None:
        new_entry = AlbumComments(album_id=entry_id, creator_id=user.id, text=content)
        db.session.add(new_entry)
    else:
        return {'Missing content for Comment'}

    db.session.commit()

def _comment_single(user, entry_id, content):
    if content is not None:
        new_entry =SingleComments(single_id=entry_id, creator_id=user.id, text=content)
        db.session.add(new_entry)
    else:
        return {'Missing content for Comment'}

    db.session.commit()

def _comment_episode(user, entry_id, content):
    if content is not None:
        new_entry = EpisodeComments(episode_id=entry_id, creator_id=user.id, text=content)
        db.session.add(new_entry)
    else:
        return {'Missing content for Comment'}

    db.session.commit()

def _comment_list(user, entry_id, content):
    if content is not None:
        new_entry = ListComments(list_id=entry_id, creator_id=user.id, text=content)
        db.session.add(new_entry)
    else:
        return {'Missing content for Comment'}

    db.session.commit()

# -------------------------------------------------------------------------------------
# delete
# -------------------------------------------------------------------------------------

def _get_comment(entry_id, comment_id):
    comment = db.session.query(AlbumComments).where(AlbumComments.album_id == entry_id, AlbumComments.id == comment_id).first()
    if comment:
        return comment

    comment = db.session.query(SingleComments).where(SingleComments.single_id == entry_id, SingleComments.id == comment_id).first()
    if comment:
        return comment

    comment = db.session.query(EpisodeComments).where(EpisodeComments.episode_id == entry_id, EpisodeComments.id == comment_id).first()
    if comment:
        return comment

    comment = db.session.query(ListComments).where(ListComments.list_id == entry_id, ListComments.id == comment_id).first()
    return comment

# -------------------------------------------------------------------------------------
# like
# -------------------------------------------------------------------------------------

def _like_album_comment(user, album_id, comment_id):
    exists = (
        db.session.query(LikedAlbumComments).filter(LikedAlbumComments.album_comments_id == comment_id, LikedAlbumComments.user_id == user.id, LikedAlbumComments.album_comments_id == album_id).first()
    )
    if exists:
        return

    liked_comment = LikedAlbumComments(
        user_id=user.id,
        album_comments_id=comment_id
    )
    db.session.add(liked_comment)
    db.session.commit()

def _like_single_comment(user, single_id, comment_id):
    exists = (
        db.session.query(LikedSingleComments).filter(LikedSingleComments.single_comments_id == comment_id, LikedSingleComments.user_id == user.id, LikedSingleComments.single_comments_id == single_id).first()
    )
    if exists:
        return

    liked_comment = LikedSingleComments(
        user_id=user.id,
        single_comments_id=comment_id
    )
    db.session.add(liked_comment)
    db.session.commit()

def _like_episode_comment(user,episode_id, comment_id):
    exists = (
        db.session.query(LikedEpisodeComments).filter(LikedEpisodeComments.episode_comments_id == comment_id,LikedEpisodeComments.user_id == user.id, LikedEpisodeComments.episode_comments_id == episode_id).first()
    )
    if exists:
        return

    liked_comment = LikedEpisodeComments(
        user_id=user.id,
        episode_comments_id=comment_id
    )
    db.session.add(liked_comment)
    db.session.commit()

def _like_list_comment(user, list_id, comment_id):
    exists = (
        db.session.query(LikedListComments).filter(LikedListComments.comment_id == comment_id, LikedListComments.user_id == user.id, LikedListComments.comment_id == list_id).first()
    )
    if exists:
        return

    liked_comment = LikedListComments(
        user_id=user.id,
        comment_id=comment_id
    )
    db.session.add(liked_comment)
    db.session.commit()

# -------------------------------------------------------------------------------------
# unlike
# -------------------------------------------------------------------------------------

def _unlike_album_comment(user, comment_id):
    like = (db.session.query(LikedAlbumComments).filter(LikedAlbumComments.user_id == user.id, LikedAlbumComments.album_comments_id == comment_id).first())

    if not like:
        return

    db.session.delete(like)
    db.session.commit()


def _unlike_single_comment(user, comment_id):
    like = (db.session.query(LikedSingleComments).filter(LikedSingleComments.user_id == user.id, LikedSingleComments.single_comments_id == comment_id).first())

    if not like:
        return

    db.session.delete(like)
    db.session.commit()


def _unlike_episode_comment(user, comment_id):
    like = (db.session.query(LikedEpisodeComments).filter(LikedEpisodeComments.user_id == user.id, LikedEpisodeComments.episode_comments_id == comment_id).first())

    if not like:
        return

    db.session.delete(like)
    db.session.commit()

def _unlike_list_comment(user, comment_id):
    like = (db.session.query(LikedListComments).filter(LikedListComments.user_id == user.id, LikedListComments.comment_id == comment_id).first())

    if not like:
        return

    db.session.delete(like)
    db.session.commit()


class CommentService:
    @staticmethod
    def get_all_comments(user, entry_id):
        entry_data = db.session.get(Albums, entry_id)
        if entry_data is not None:
            return _get_comment_album(user, entry_id)

        entry_data = db.session.get(Singles, entry_id)
        if entry_data is not None:
            return _get_comment_single(user, entry_id)

        entry_data = db.session.get(Episodes, entry_id)
        if entry_data is not None:
            return _get_comment_episode(user, entry_id)

        entry_data = db.session.get(Lists, entry_id)
        if entry_data is not None:
            return _get_comment_list(user, entry_id)


    @staticmethod
    def post_new_comment(user, entry_id, content):
        entry_data = db.session.get(Albums, entry_id)
        if entry_data is not None:
            _comment_album(user, entry_id, content)
            return

        entry_data = db.session.get(Singles, entry_id)
        if entry_data is not None:
            _comment_single(user, entry_id, content)
            return

        entry_data = db.session.get(Episodes, entry_id)
        if entry_data is not None:
            _comment_episode(user, entry_id, content)
            return

        entry_data = db.session.get(Lists, entry_id)
        if entry_data is not None:
            _comment_list(user, entry_id, content)

    @staticmethod
    def delete_comment(user, entry_id, comment_id):
        comment_data = _get_comment(entry_id, comment_id)
        if not comment_data:
            return
        if comment_data.creator_id != user.id:
            return
        db.session.delete(comment_data)
        db.session.commit()

    @staticmethod
    def like_comment(user, entry_id, comment_id):
        if db.session.get(Albums, entry_id):
            comment_data = db.session.get(AlbumComments, comment_id)
            if not comment_data:
                return
            _like_album_comment(user, entry_id, comment_id)
            return

        if db.session.get(Singles, entry_id):
            comment_data = db.session.get(SingleComments, comment_id)
            if not comment_data:
                return
            _like_single_comment(user, entry_id, comment_id)
            return

        if db.session.get(Episodes, entry_id):
            comment_data = db.session.get(EpisodeComments, comment_id)
            if not comment_data:
                return
            _like_episode_comment(user, entry_id, comment_id)
            return

        if db.session.get(Lists, entry_id):
            comment_data = db.session.get(ListComments, comment_id)
            if not comment_data:
                return
            _like_list_comment(user, entry_id, comment_id)

    @staticmethod
    def unlike_comment(user, entry_id, comment_id):
        if db.session.get(Albums, entry_id):
            _unlike_album_comment(user, comment_id)
            return

        if db.session.get(Albums, entry_id):
            _unlike_single_comment(user, comment_id)
            return

        if db.session.get(Albums, entry_id):
            _unlike_episode_comment(user, comment_id)
            return

        if db.session.get(Albums, entry_id):
            _unlike_list_comment(user, comment_id)
