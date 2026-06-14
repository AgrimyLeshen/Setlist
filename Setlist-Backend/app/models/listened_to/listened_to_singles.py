from sqlalchemy import ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.extensions import db


class ListenedToSingles(db.Model):
    __tablename__ = 'listened_to_singles'
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey('users.id', ondelete="CASCADE"))
    single_id: Mapped[int] = mapped_column(Integer, ForeignKey('singles.id', ondelete="CASCADE"))
    rank: Mapped[int] = mapped_column(Integer, nullable=False)

    users: Mapped["Users"] = relationship(back_populates='listened_to_singles')
    singles: Mapped["Singles"] = relationship(back_populates='listened_to_singles')
