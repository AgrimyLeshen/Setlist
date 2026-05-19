from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class LikedEpisodeComments(db.Model):
    __tablename__ = "liked_episode_comments"
    id: Mapped[int] = mapped_column(primary_key=True)
    episode_comments_id: Mapped[int] = mapped_column(Integer, ForeignKey('episode_comments.id', ondelete="CASCADE"))
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"))

    episode_comments = relationship("EpisodeComments", back_populates="liked_episode_comments")
    users = relationship("Users", back_populates="liked_episode_comments")