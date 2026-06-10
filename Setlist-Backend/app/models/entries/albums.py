from __future__ import annotations
from typing import List
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class Albums(db.Model):
    query = None
    __tablename__ = 'albums'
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

    listened_to_albums = relationship("ListenedToAlbums", back_populates="albums")
    liked_albums = relationship("LikedAlbums", back_populates="albums")
    backlogs_albums = relationship("BacklogsAlbums", back_populates="albums")
    ratings_albums = relationship("RatingsAlbums", back_populates="albums")
    lists_albums = relationship("ListsAlbums", back_populates="albums")
    album_comments = relationship("AlbumComments", back_populates="albums")