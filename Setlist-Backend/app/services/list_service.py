import requests
from sqlalchemy import func

from app.extensions import db
from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.models.lists.liked_lists import LikedLists
from app.models.lists.lists import Lists
from app.models.lists.lists_albums import ListsAlbums
from app.models.lists.lists_episodes import ListsEpisodes
from app.models.lists.lists_singles import ListsSingles
from app.models.users import Users
from app.routes.entry import entry


def _add_album(list_, album):
    exists = db.session.query(ListsAlbums).where(ListsAlbums.list_id == list_.id, ListsAlbums.album_id == album.id).first()
    if exists:
        return
    rank = list_.last_index

    entry = ListsAlbums(
        list_id=list_.id,
        album_id=album.id,
        rank=rank
    )
    list_.last_index = rank + 1

    db.session.add(entry)
    db.session.commit()


def _add_single(list_, single):
    exists = db.session.query(ListsSingles).where(ListsSingles.list_id == list_.id,ListsSingles.single_id == single.id).first()
    if exists:
        return

    rank = list_.last_index

    entry = ListsSingles(
        list_id=list_.id,
        single_id=single.id,
        rank=rank
    )
    list_.last_index = rank + 1

    db.session.add(entry)
    db.session.commit()


def _add_episode(list_, episode):
    exists = db.session.query(ListsEpisodes).where(ListsEpisodes.list_id == list_.id,ListsEpisodes.episode_id == episode.id).first()
    if exists:
        return

    rank = list_.last_index

    entry = ListsEpisodes(
        list_id=list_.id,
        episode_id=episode.id,
        rank=rank
    )
    list_.last_index = rank + 1

    db.session.add(entry)
    db.session.commit()

def _remove_album(list_, album):
    db_entry = db.session.query(ListsAlbums).where(ListsAlbums.list_id == list_.id,ListsAlbums.album_id == album.id).first()
    if db_entry is None:
        return

    db.session.delete(db_entry)
    db.session.commit()

def _remove_single(list_, single):
    db_entry = db.session.query(ListsSingles).where(ListsSingles.list_id == list_.id,ListsSingles.single_id == single.id).first()
    if db_entry is None:
        return

    db.session.delete(db_entry)
    db.session.commit()

def _remove_episode(list_, episode):
    db_entry = db.session.query(ListsEpisodes).where(ListsEpisodes.list_id == list_.id,ListsEpisodes.episode_id == episode.id).first()
    if db_entry is None:
        return

    db.session.delete(db_entry)
    db.session.commit()

def _get_list_like_status(user, list_id):

    if user is None:
        return False

    return (
        db.session.query(LikedLists)
        .filter(
            LikedLists.user_id == user.id,
            LikedLists.list_id == list_id
        )
        .first()
        is not None
    )

class ListService:

    @staticmethod
    def get_new_lists(user):

        lists = (db.session.query(Lists).order_by(Lists.id.desc()))

        results = []

        for list_ in lists:
            creator = db.session.get(Users, list_.creator_id)

            results.append({
                "id": list_.id,
                "name": list_.name,
                "description": list_.description,
                "creator": creator.name,
                "creator_pfp": creator.profile_picture,
                "like_count": db.session.query(LikedLists).filter(LikedLists.list_id == list_.id).count(),
                "like_status": _get_list_like_status(user, list_.id),
                "preview_covers": ListService.get_preview_covers(list_)
            })
        return results

    @staticmethod
    def get_popular_lists(user):

        like_counts = (db.session.query(LikedLists.list_id,func.count(LikedLists.user_id).label("like_count"))
            .group_by(LikedLists.list_id)
            .order_by(func.count(LikedLists.user_id).desc())
            .all()
        )

        results = []

        for list_id, like_count in like_counts:
            list_ = db.session.get(Lists, list_id)
            if not list_:
                continue

            creator = db.session.get(Users, list_.creator_id)

            results.append({
                "id": list_.id,
                "name": list_.name,
                "description": list_.description,
                "creator": creator.name,
                "creator_pfp": creator.profile_picture,
                "like_count": like_count,
                "like_status": _get_list_like_status(user, list_.id),
                "preview_covers": ListService.get_preview_covers(list_)
            })
        return results

    @staticmethod
    def create_list(user, name, description):
        new_list = Lists(
            creator_id=user.id,
            name=name,
            description=description,
        )
        db.session.add(new_list)
        db.session.commit()
        db.session.refresh(new_list)

        creator = db.session.get(Users, new_list.creator_id)

        return {
            "id": new_list.id,
            "name": new_list.name,
            "description": new_list.description,
            "creator": creator.name,
            "creator_pfp": creator.profile_picture,
            "like_count": 0,
            "like_status": False,
            "preview_covers": []
        }

    @staticmethod
    def delete_list(user, list_id):
        list_ = db.session.get(Lists, list_id)

        if not list_:
            return
        if list_.creator_id != user.id:
            return

        db.session.delete(list_)
        db.session.commit()

    @staticmethod
    def edit_list(user, list_id, name=None, description=None):
        list_ = db.session.get(Lists, list_id)
        if not list_:
            return None
        if list_.creator_id != user.id:
            return
        if name is not None:
            list_.name = name
        if description is not None:
            list_.description = description

        db.session.commit()
        return list_

    @staticmethod
    def add_to_list(user, list_id, entry_id):
        list_ = db.session.query(Lists).where(Lists.id == list_id, Lists.creator_id == user.id).first()

        if not list_:
            return

        album = db.session.get(Albums, entry_id)
        if album:
            _add_album(list_, album)
            return

        single = db.session.get(Singles, entry_id)
        if single:
            _add_single(list_, single)
            return
        episode = db.session.get(Episodes, entry_id)
        if episode:
            _add_episode(list_, episode)
            return

    @staticmethod
    def delete_from_list(user, list_id, entry_id):
        list_ = db.session.query(Lists).where(Lists.id == list_id, Lists.creator_id == user.id).first()

        if not list_:
            return

        album = db.session.get(Albums, entry_id)
        if album:
            _remove_album(list_, album)
            return

        single = db.session.get(Singles, entry_id)
        if single:
            _remove_single(list_, single)
            return

        episode = db.session.get(Episodes, entry_id)
        if episode:
            _remove_episode(list_, episode)
            return

    @staticmethod
    def get_list_content(list_id, page):
        list_ = db.session.get(Lists, list_id)
        if not list_:
            return None
        creator = db.session.get(Users, list_.creator_id)
        creator_name = creator.name
        creator_pfp = creator.profile_picture

        results = []

        for relation in list_.lists_albums:
            entry = relation.albums.to_dict()

            results.append({
                "rank": relation.rank,
                **entry
            })

        for relation in list_.lists_singles:
            entry = relation.singles.to_dict()

            results.append({
                "rank": relation.rank,
                **entry
            })

        for relation in list_.lists_episodes:
            entry = relation.episodes.to_dict()

            results.append({
                "rank": relation.rank,
                **entry
            })

        results = sorted(results, key=lambda x: x["rank"], reverse=True)




        return {
            "list": {
                "id": list_.id,
                "name": list_.name,
                "description": list_.description,
                "creator": creator_name,
                "creator_pfp": creator_pfp,
                "preview_covers": ListService.get_preview_covers(list_)
            },
            "content": results
        }

    @staticmethod
    def get_preview_covers(list_):
        entries = []

        for relation in list_.lists_albums:
            entries.append({
                "rank": relation.rank,
                "cover": relation.albums.cover_medium
            })
        for relation in list_.lists_singles:
            entries.append({
                "rank": relation.rank,
                "cover": relation.singles.cover_medium
            })
        for relation in list_.lists_episodes:
            entries.append({
                "rank": relation.rank,
                "cover": relation.episodes.cover_medium
            })

        entries.sort(key=lambda x: x["rank"], reverse=True)

        return [
            entry["cover"]
            for entry in entries[:3]
        ]

    @staticmethod
    def like_list(user, list_id):
        ranking = user.last_liked_list_index
        list_ = db.session.get(Lists, list_id)
        if not list_:
            return

        new_entry = LikedLists(list_id=list_id, user_id=user.id, rank=ranking)
        user.last_liked_list_index = ranking + 1

        db.session.add(new_entry)
        db.session.commit()

    @staticmethod
    def unlike_list(user, list_id):
        db_entry = db.session.query(LikedLists).where(LikedLists.user_id == user.id, LikedLists.list_id == list_id).first()
        if db_entry is None:
            return
        db.session.delete(db_entry)
        db.session.commit()
