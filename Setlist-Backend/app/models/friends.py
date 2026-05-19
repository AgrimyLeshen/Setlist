from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db
from app.services.password_service import PasswordService


class Friends(db.Model):
    __tablename__ = "friends"
    id: Mapped[int] = mapped_column(primary_key=True)
    user1_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    user2_id: Mapped[int] = mapped_column(ForeignKey("users.id"))

    user1 = relationship("Users", foreign_keys=[user1_id], back_populates="friends_sent")
    user2 = relationship("Users", foreign_keys=[user2_id], back_populates="friends_received")