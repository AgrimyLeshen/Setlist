from sqlalchemy import ForeignKey, Integer, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.extensions import db


class RatingsEpisodes(db.Model):
    __tablename__ = 'ratings_episodes'
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey('users.id', ondelete="CASCADE"))
    episode_id: Mapped[int] = mapped_column(Integer, ForeignKey('episodes.id', ondelete="CASCADE"))
    rating: Mapped[int] = mapped_column(Integer, default=0)
    rank: Mapped[int] = mapped_column(Integer, nullable=False)

    users: Mapped["Users"] = relationship(back_populates='ratings_episodes')
    episodes: Mapped["Episodes"] = relationship(back_populates='ratings_episodes')