from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class EpisodeComments(db.Model):
    __tablename__ = "episode_comments"
    id: Mapped[int] = mapped_column(primary_key=True)
    episode_id: Mapped[int] = mapped_column(Integer, ForeignKey('episodes.id', ondelete="CASCADE"))
    creator_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    text: Mapped[str] = mapped_column(Text, nullable=False)

    episodes = relationship("Episodes", back_populates="episode_comments")
    users = relationship("Users", back_populates="episode_comments")
    liked_episode_comments = relationship("LikedEpisodeComments", back_populates="episode_comments")
