from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class ListComments(db.Model):
    __tablename__ = "list_comments"
    id: Mapped[int] = mapped_column(primary_key=True)
    list_id: Mapped[int] = mapped_column(Integer, ForeignKey("lists.id", ondelete="CASCADE"))
    creator_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    text: Mapped[str] = mapped_column(Text, nullable=False)

    lists = relationship("Lists", back_populates="list_comments")
    users = relationship("Users", back_populates="list_comments")
    liked_list_comments = relationship("LikedListComments", back_populates="list_comments")
