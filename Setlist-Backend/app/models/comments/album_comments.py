from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class AlbumComments(db.Model):
    __tablename__ = "album_comments"
    id: Mapped[int] = mapped_column(primary_key=True)
    album_id: Mapped[int] = mapped_column(Integer, ForeignKey('albums.id', ondelete="CASCADE"))
    creator_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    text: Mapped[str] = mapped_column(Text, nullable=False)

    albums = relationship("Albums", back_populates="album_comments")
    users = relationship("Users", back_populates="album_comments")
    liked_album_comments = relationship("LikedAlbumComments", back_populates="album_comments")
