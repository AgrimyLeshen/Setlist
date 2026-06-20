import requests
from app.extensions import db
from app.models.lists.lists import Lists
from app.models.users import Users
from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.models.liked import liked_singles, liked_episodes
from app.models.liked.liked_albums import LikedAlbums
from app.models.liked.liked_episodes import LikedEpisodes
from app.models.liked.liked_singles import LikedSingles
from app.services.list_service import ListService


class UsersService:

    @staticmethod
    def get_user_information(user: Users):
        data = db.session.get(Users, user.id)

        user_information = {
            'id': user.id,
            'username': user.name,
            'email': user.email,
            'profile_picture': user.profile_picture
        }
        return user_information

    @staticmethod
    def get_all_lists(user: Users):
        lists = db.session.query(Lists).where(Lists.creator_id == user.id).order_by(Lists.name).all()

        results = []

        for list_ in lists:
            creator = db.session.get(Users, list_.creator_id)
            creator_name = creator.name
            creator_pfp = creator.profile_picture

            results.append({
                "id": list_.id,
                "name": list_.name,
                "description": list_.description,
                "creator": creator_name,
                "creator_pfp": creator_pfp,
                "preview_covers": ListService.get_preview_covers(list_)
            })
        return results

    @staticmethod
    def get_all_liked_entries(user: Users, page: int = 1):

        liked_albums: list = db.session.query(LikedAlbums).where(LikedAlbums.user_id == user.id)
        liked_singles: list = db.session.query(LikedSingles).where(LikedSingles.user_id == user.id)
        liked_episodes: list = db.session.query(LikedEpisodes).where(LikedEpisodes.user_id == user.id)

        merged = []

        merged.extend(liked_albums)
        merged.extend(liked_singles)
        merged.extend(liked_episodes)

        merged.sort(key = lambda item: item.rank, reverse = True)

        returnable_data = []

        for item in merged:
            entry = None
            if isinstance(item, LikedAlbums):
                entry = db.session.get(Albums, item.album_id)
            elif isinstance(item, LikedSingles):
                entry = db.session.get(Singles, item.single_id)
            elif isinstance(item, LikedEpisodes):
                entry = db.session.get(Episodes, item.episode_id)
            else:
                continue

            returnable_data.append(entry.to_dict())

        return returnable_data[(page-1) * 50: page * 50]