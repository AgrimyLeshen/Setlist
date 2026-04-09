from __future__ import annotations
from typing import List
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db


class Single(db.Model):
    __tablename__ = 'single'
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(nullable=False)
    artist: Mapped[str] = mapped_column(nullable=False, unique=True)
    #reviews:
    length: Mapped[int] = mapped_column(nullable=False)
    #genres:
    #tags:
    #comments:

    listened_to: Mapped[List["ListenedTo"]] = relationship(back_populates="single")
