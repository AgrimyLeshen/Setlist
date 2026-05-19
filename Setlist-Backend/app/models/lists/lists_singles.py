from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class ListsSingles(db.Model):
    __tablename__ = "lists_singles"
    id: Mapped[int] = mapped_column(primary_key=True)
    list_id: Mapped[int] = mapped_column(Integer, ForeignKey("lists.id", ondelete="CASCADE"))
    single_id: Mapped[int] = mapped_column(Integer, ForeignKey("singles.id", ondelete="CASCADE"))
    rank: Mapped[int] = mapped_column(Integer, nullable=False)

    lists = relationship("Lists", back_populates="lists_singles")
    singles = relationship("Singles", back_populates="lists_singles")
