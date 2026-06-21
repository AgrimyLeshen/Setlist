from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class LikedLists(db.Model):
    __tablename__ = "liked_lists"
    id: Mapped[int] = mapped_column(primary_key=True)
    list_id: Mapped[int] = mapped_column(Integer, ForeignKey("lists.id", ondelete="CASCADE"))
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    rank: Mapped[int] = mapped_column(Integer, nullable=False)

    lists = relationship("Lists", back_populates="liked_lists")
    users = relationship("Users", back_populates="liked_lists")
