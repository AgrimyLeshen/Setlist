from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class ListsEpisodes(db.Model):
    __tablename__ = "lists_episodes"
    id: Mapped[int] = mapped_column(primary_key=True)
    list_id: Mapped[int] = mapped_column(Integer, ForeignKey("lists.id", ondelete="CASCADE"))
    episode_id: Mapped[int] = mapped_column(Integer, ForeignKey("episodes.id", ondelete="CASCADE"))
    rank: Mapped[int] = mapped_column(Integer, nullable=False)

    lists = relationship("Lists", back_populates="lists_episodes")
    episodes = relationship("Episodes", back_populates="lists_episodes")
