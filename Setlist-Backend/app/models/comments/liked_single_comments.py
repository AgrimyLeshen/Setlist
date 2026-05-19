from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class LikedSingleComments(db.Model):
    __tablename__ = "liked_single_comments"
    id: Mapped[int] = mapped_column(primary_key=True)
    single_comments_id: Mapped[int] = mapped_column(Integer, ForeignKey('single_comments.id', ondelete="CASCADE"))
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"))

    single_comments = relationship("SingleComments", back_populates="liked_single_comments")
    users = relationship("Users", back_populates="liked_single_comments")