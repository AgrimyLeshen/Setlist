import requests
from app.extensions import db
from app.models.users import Users
from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.models.liked import liked_singles, liked_episodes
from app.models.liked.liked_albums import LikedAlbums
from app.models.liked.liked_episodes import LikedEpisodes
from app.models.liked.liked_singles import LikedSingles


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