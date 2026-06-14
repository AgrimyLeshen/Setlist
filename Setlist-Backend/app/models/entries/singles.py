from __future__ import annotations
from typing import List
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class Singles(db.Model):
    __tablename__ = 'singles'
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

    listened_to_singles = relationship("ListenedToSingles", back_populates="singles")
    liked_singles = relationship("LikedSingles", back_populates="singles")
    backlogs_singles = relationship("BacklogsSingles", back_populates="singles")
    ratings_singles = relationship("RatingsSingles", back_populates="singles")
    lists_singles = relationship("ListsSingles", back_populates="singles")
    single_comments = relationship("SingleComments", back_populates="singles")
