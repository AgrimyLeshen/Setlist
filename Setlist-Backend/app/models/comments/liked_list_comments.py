from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class LikedListComments(db.Model):
    __tablename__ = "liked_list_comments"
    id: Mapped[int] = mapped_column(primary_key=True)
    comment_id: Mapped[int] = mapped_column(Integer, ForeignKey("list_comments.id", ondelete="CASCADE"))
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"))


    list_comments = relationship("ListComments", back_populates="liked_list_comments")
    users = relationship("Users", back_populates="liked_list_comments")