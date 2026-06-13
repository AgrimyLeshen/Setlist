from __future__ import annotations
from typing import List
from sqlalchemy.orm import Mapped, mapped_column
from app.extensions import db


class Charts(db.Model):
    __tablename__ = 'charts'
    id: Mapped[int] = mapped_column(primary_key=True)
    entry_id: Mapped[int] = mapped_column(nullable=False)
    type: Mapped[str] = mapped_column(nullable=False)
