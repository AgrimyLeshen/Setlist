from sqlalchemy import ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.extensions import db


class ListenedTo(db.Model):
    __tablename__ = 'listened_to'
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey('users.id'))
    single_id: Mapped[int] = mapped_column(Integer, ForeignKey('single.id'))

    user: Mapped["User"] = relationship(back_populates='listened_to')
    single: Mapped["Single"] = relationship(back_populates='listened_to')