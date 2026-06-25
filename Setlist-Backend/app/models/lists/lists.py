from __future__ import annotations
from typing import List
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db



class Lists(db.Model):
    __tablename__ = "lists"
    id: Mapped[int] = mapped_column(primary_key=True)
    creator_id: Mapped[int] = mapped_column(db.ForeignKey("users.id"), nullable=False)
    name: Mapped[str] = mapped_column(db.String, nullable=False)
    description: Mapped[str] = mapped_column(db.String, nullable=True)
    last_index: Mapped[int] = mapped_column(nullable=False, default=0)

    users = relationship("Users", back_populates="lists")
    liked_lists = relationship("LikedLists", back_populates="lists")
    lists_albums = relationship("ListsAlbums", back_populates="lists")
    lists_singles = relationship("ListsSingles", back_populates="lists")
    lists_episodes = relationship("ListsEpisodes", back_populates="lists")
    list_comments = relationship("ListComments", back_populates="lists")