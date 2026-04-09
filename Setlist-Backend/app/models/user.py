from __future__ import annotations
from typing import List
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db
from app.services.password_service import PasswordService


class User(db.Model):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    password: Mapped[str] = mapped_column(nullable=False)
    name: Mapped[str] = mapped_column(nullable=False, unique=True)
    email: Mapped[str] = mapped_column(nullable=False, unique=True)

    listened_to: Mapped[List["ListenedTo"]] = relationship(back_populates="user")

    def set_password(self, password: str):
        self.password = PasswordService.hash_password(password)

    def check_password(self, password: str) -> bool:
        return PasswordService.verify_password(password, self.password)