from importlib.metadata import distribution

import requests
from sqlalchemy import func

from app.extensions import db
from app.models.backlogs.backlogs_albums import BacklogsAlbums
from app.models.backlogs.backlogs_episodes import BacklogsEpisodes
from app.models.backlogs.backlogs_singles import BacklogsSingles
from app.models.comments.album_comments import AlbumComments
from app.models.comments.episode_comments import EpisodeComments
from app.models.comments.liked_album_comments import LikedAlbumComments
from app.models.comments.liked_episode_comments import LikedEpisodeComments
from app.models.comments.liked_list_comments import LikedListComments
from app.models.comments.liked_single_comments import LikedSingleComments
from app.models.comments.list_comments import ListComments
from app.models.comments.single_comments import SingleComments
from app.models.listened_to.listened_to_albums import ListenedToAlbums
from app.models.listened_to.listened_to_episodes import ListenedToEpisodes
from app.models.listened_to.listened_to_singles import ListenedToSingles
from app.models.lists.liked_lists import LikedLists
from app.models.lists.lists import Lists
from app.models.ratings.ratings_albums import RatingsAlbums
from app.models.ratings.ratings_episodes import RatingsEpisodes
from app.models.ratings.ratings_singles import RatingsSingles
from app.models.users import Users
from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.models.liked import liked_singles, liked_episodes
from app.models.liked.liked_albums import LikedAlbums
from app.models.liked.liked_episodes import LikedEpisodes
from app.models.liked.liked_singles import LikedSingles
from app.services.list_service import ListService
from app.services.statistics_service import StatisticsService


class UsersService:

    @staticmethod
    def get_user_information(user: Users):
        data = db.session.get(Users, user.id)

        user_information = {
            'user_id': user.id,
            'username': user.name,
            'email': user.email,
            'profile_picture': user.profile_picture
        }
        return user_information

    @staticmethod
    def get_all_lists(user: Users):
        if user is None:
            return []
        
        lists = db.session.query(Lists).where(Lists.creator_id == user.id).order_by(Lists.name).all()

        results = []

        for list_ in lists:
            creator = db.session.get(Users, list_.creator_id)
            creator_name = creator.name
            creator_pfp = creator.profile_picture

            like_count = (db.session.query(LikedLists).filter(LikedLists.list_id == list_.id).count())
            liked_by_user = (db.session.query(LikedLists.id).filter(LikedLists.list_id == list_.id,LikedLists.user_id == user.id)
                .first()
                is not None
            )

            results.append({
                "id": list_.id,
                "name": list_.name,
                "description": list_.description,
                "creator": creator_name,
                "creator_pfp": creator_pfp,
                "preview_covers": ListService.get_preview_covers(list_),
                "like_count": like_count,
                "like_status": liked_by_user
            })
        return results

    @staticmethod
    def get_all_liked_entries(user: Users):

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

        return returnable_data

    def get_all_listened_entries(user: Users, page: int = 1):

        listened_to_albums: list = db.session.query(ListenedToAlbums).where(ListenedToAlbums.user_id == user.id)
        listened_to_singles: list = db.session.query(ListenedToSingles).where(ListenedToSingles.user_id == user.id)
        listened_to_episodes: list = db.session.query(ListenedToEpisodes).where(ListenedToEpisodes.user_id == user.id)

        merged = []

        merged.extend(listened_to_albums)
        merged.extend(listened_to_singles)
        merged.extend(listened_to_episodes)

        merged.sort(key=lambda item: item.rank, reverse=True)

        returnable_data = []

        for item in merged:
            entry = None
            if isinstance(item, ListenedToAlbums):
                entry = db.session.get(Albums, item.album_id)
            elif isinstance(item, ListenedToSingles):
                entry = db.session.get(Singles, item.single_id)
            elif isinstance(item, ListenedToEpisodes):
                entry = db.session.get(Episodes, item.episode_id)
            else:
                continue

            returnable_data.append(entry.to_dict())

        return returnable_data

    def get_all_backlogs_entries(user: Users):

        album_backlogs: list = db.session.query(BacklogsAlbums).where(BacklogsAlbums.user_id == user.id)
        single_backlogs: list = db.session.query(BacklogsSingles).where(BacklogsSingles.user_id == user.id)
        episode_backlogs: list = db.session.query(BacklogsEpisodes).where(BacklogsEpisodes.user_id == user.id)

        merged = []

        merged.extend(album_backlogs)
        merged.extend(single_backlogs)
        merged.extend(episode_backlogs)

        merged.sort(key=lambda item: item.rank, reverse=True)

        returnable_data = []

        for item in merged:
            entry = None
            if isinstance(item, BacklogsAlbums):
                entry = db.session.get(Albums, item.album_id)
            elif isinstance(item, BacklogsSingles):
                entry = db.session.get(Singles, item.single_id)
            elif isinstance(item, BacklogsEpisodes):
                entry = db.session.get(Episodes, item.episode_id)
            else:
                continue

            returnable_data.append(entry.to_dict())

        return returnable_data

    def get_all_rated_entries(user: Users):

        rated_albums: list = db.session.query(RatingsAlbums).where(RatingsAlbums.user_id == user.id)
        rated_singles: list = db.session.query(RatingsSingles).where(RatingsSingles.user_id == user.id)
        rated_episodes: list = db.session.query(RatingsEpisodes).where(RatingsEpisodes.user_id == user.id)

        merged = []

        merged.extend(rated_albums)
        merged.extend(rated_singles)
        merged.extend(rated_episodes)

        merged.sort(key=lambda item: item.rank, reverse=True)

        returnable_data = []

        for item in merged:
            if isinstance(item, RatingsAlbums):
                entry = db.session.get(Albums, item.album_id)
            elif isinstance(item, RatingsSingles):
                entry = db.session.get(Singles, item.single_id)
            elif isinstance(item, RatingsEpisodes):
                entry = db.session.get(Episodes, item.episode_id)
            else:
                continue

            returnable_data.append({
                **entry.to_dict(),
                "user_status": StatisticsService.get_user_entry_status(user.id, entry.id)
            })

        return returnable_data

    @staticmethod
    def get_user_rating(user):

        distribution = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
        total = 0

        tables = [
            RatingsAlbums,
            RatingsSingles,
            RatingsEpisodes
        ]

        for table in tables:
            results = (
                db.session.query(table.rating, func.count(table.id))
                .filter(table.user_id == user.id)
                .group_by(table.rating)
                .all()
            )
            for rating, count in results:
                distribution[rating] += count
                total += count

        return {
            "distribution": distribution,
            "total_rated": total
        }

    @staticmethod
    def get_all_liked_lists(user: Users):
        liked_lists = db.session.query(LikedLists).where(LikedLists.user_id == user.id).all()

        liked_lists.sort(key=lambda item: item.rank, reverse=True)

        results = []

        for like in liked_lists:
            entry = db.session.get(Lists, like.list_id)
            if not entry:
                continue

            creator = db.session.get(Users, entry.creator_id)

            like_count = db.session.query(LikedLists).filter(LikedLists.list_id == entry.id).count()
            liked_by_user = db.session.query(LikedLists).filter(LikedLists.list_id == entry.id, LikedLists.user_id == user.id).first() is not None

            results.append({
                "id": entry.id,
                "name": entry.name,
                "description": entry.description,
                "creator": creator.name,
                "creator_pfp": creator.profile_picture,
                "preview_covers": ListService.get_preview_covers(entry),
                "like_count": like_count,
                "like_status": liked_by_user
            })
        return results

    @staticmethod
    def get_user_statistics(user):
        return {
            "liked": (
                    db.session.query(LikedAlbums).filter_by(user_id=user.id).count()
                    + db.session.query(LikedSingles).filter_by(user_id=user.id).count()
                    + db.session.query(LikedEpisodes).filter_by(user_id=user.id).count()
            ),

            "listened": (
                    db.session.query(ListenedToAlbums).filter_by(user_id=user.id).count()
                    + db.session.query(ListenedToSingles).filter_by(user_id=user.id).count()
                    + db.session.query(ListenedToEpisodes).filter_by(user_id=user.id).count()
            ),

            "backlog": (
                    db.session.query(BacklogsAlbums).filter_by(user_id=user.id).count()
                    + db.session.query(BacklogsSingles).filter_by(user_id=user.id).count()
                    + db.session.query(BacklogsEpisodes).filter_by(user_id=user.id).count()
            ),

            "ratings": UsersService.get_user_rating(user),

            "lists": (
                db.session.query(Lists)
                .filter(Lists.creator_id == user.id)
                .count()
            ),
        }
