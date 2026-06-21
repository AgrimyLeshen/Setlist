from __future__ import annotations
from typing import List
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db
from app.services.password_service import PasswordService


class Users(db.Model):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    password: Mapped[str] = mapped_column(nullable=False)
    name: Mapped[str] = mapped_column(nullable=False, unique=True)
    email: Mapped[str] = mapped_column(nullable=False, unique=True)
    profile_picture: Mapped[str] = mapped_column(nullable=True, unique=False)
    last_liked_index: Mapped[int] = mapped_column(nullable=False, unique=False, default=0)
    last_listened_index: Mapped[int] = mapped_column(nullable=False, unique=False, default=0)
    last_backlogs_index: Mapped[int] = mapped_column(nullable=False, unique=False, default=0)
    last_rated_index: Mapped[int] = mapped_column(nullable=False, unique=False, default=0)
    last_liked_list_index: Mapped[int] = mapped_column(nullable=False, unique=False, default=0)
    last_liked_comment_index: Mapped[int] = mapped_column(nullable=False, unique=False, default=0)

    friends_sent = relationship("Friends", foreign_keys="Friends.user1_id", back_populates="user1")
    friends_received = relationship("Friends", foreign_keys="Friends.user2_id", back_populates="user2")

    listened_to_singles = relationship("ListenedToSingles", back_populates="users")
    listened_to_albums = relationship("ListenedToAlbums", back_populates="users")
    listened_to_episodes = relationship("ListenedToEpisodes", back_populates="users")

    liked_singles = relationship("LikedSingles", back_populates="users")
    liked_albums = relationship("LikedAlbums", back_populates="users")
    liked_episodes = relationship("LikedEpisodes", back_populates="users")

    backlogs_singles = relationship("BacklogsSingles", back_populates="users")
    backlogs_albums = relationship("BacklogsAlbums", back_populates="users")
    backlogs_episodes = relationship("BacklogsEpisodes", back_populates="users")

    ratings_singles = relationship("RatingsSingles", back_populates="users")
    ratings_albums = relationship("RatingsAlbums", back_populates="users")
    ratings_episodes = relationship("RatingsEpisodes", back_populates="users")

    lists = relationship("Lists", back_populates="users")
    liked_lists = relationship("LikedLists", back_populates="users")

    list_comments = relationship("ListComments", back_populates="users")
    album_comments = relationship("AlbumComments", back_populates="users")
    single_comments = relationship("SingleComments", back_populates="users")
    episode_comments = relationship("EpisodeComments", back_populates="users")
    liked_list_comments = relationship("LikedListComments", back_populates="users")
    liked_single_comments = relationship("LikedSingleComments", back_populates="users")
    liked_album_comments = relationship("LikedAlbumComments", back_populates="users")
    liked_episode_comments = relationship("LikedEpisodeComments", back_populates="users")

    def set_password(self, password: str):
        self.password = PasswordService.hash_password(password)

    def check_password(self, password: str) -> bool:
        return PasswordService.verify_password(password, self.password)
