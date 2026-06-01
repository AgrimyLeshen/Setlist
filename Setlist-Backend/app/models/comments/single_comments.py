from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class SingleComments(db.Model):
    __tablename__ = "single_comments"
    id: Mapped[int] = mapped_column(primary_key=True)
    single_id: Mapped[int] = mapped_column(Integer, ForeignKey('singles.id', ondelete="CASCADE"))
    creator_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    text: Mapped[str] = mapped_column(Text, nullable=False)

    singles = relationship("Singles", back_populates="single_comments")
    users = relationship("Users", back_populates="single_comments")
    liked_single_comments = relationship("LikedSingleComments", back_populates="single_comments")