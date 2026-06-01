from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class LikedAlbumComments(db.Model):
    __tablename__ = "liked_album_comments"
    id: Mapped[int] = mapped_column(primary_key=True)
    album_comments_id: Mapped[int] = mapped_column(Integer, ForeignKey('album_comments.id', ondelete="CASCADE"))
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"))

    album_comments = relationship("AlbumComments", back_populates="liked_album_comments")
    users = relationship("Users", back_populates="liked_album_comments")
