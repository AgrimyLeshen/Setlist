from sqlalchemy import ForeignKey, Integer, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.extensions import db


class RatingsSingles(db.Model):
    __tablename__ = 'ratings_singles'
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey('users.id', ondelete="CASCADE"))
    single_id: Mapped[int] = mapped_column(Integer, ForeignKey('singles.id', ondelete="CASCADE"))
    rating: Mapped[int] = mapped_column(Integer, default=0)
    rank: Mapped[int] = mapped_column(Integer, nullable=False)

    users: Mapped["Users"] = relationship(back_populates='ratings_singles')
    singles: Mapped["Singles"] = relationship(back_populates='ratings_singles')