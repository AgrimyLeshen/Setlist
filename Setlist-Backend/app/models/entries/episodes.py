from __future__ import annotations
from typing import List
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class Episodes(db.Model):
    __tablename__ = 'episodes'
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(nullable=False)
    artist: Mapped[str] = mapped_column(nullable=False)
    type: Mapped[str] = mapped_column(nullable=False)
    cover_medium: Mapped[str] = mapped_column(nullable=False)
    duration: Mapped[int] = mapped_column(nullable=True)
    genre: Mapped[str] = mapped_column(nullable=True)
    label: Mapped[str] = mapped_column(nullable=True)
    release_date: Mapped[str] = mapped_column(nullable=True)


    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "artist": self.artist,
            "type": self.type,
            "cover_medium": self.cover_medium,
            "duration": self.duration,
            "genre": self.genre,
            "label": self.label,
            "release_date": self.release_date
        }

    listened_to_episodes = relationship("ListenedToEpisodes", back_populates="episodes")
    liked_episodes = relationship("LikedEpisodes", back_populates="episodes")
    backlogs_episodes = relationship("BacklogsEpisodes", back_populates="episodes")
    ratings_episodes = relationship("RatingsEpisodes", back_populates="episodes")
    lists_episodes = relationship("ListsEpisodes", back_populates="episodes")
    episode_comments = relationship("EpisodeComments", back_populates="episodes")
