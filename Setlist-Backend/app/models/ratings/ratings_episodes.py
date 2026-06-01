from sqlalchemy import ForeignKey, Integer, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.extensions import db


class RatingsEpisodes(db.Model):
    __tablename__ = 'ratings_episodes'
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey('users.id', ondelete="CASCADE"))
    episode_id: Mapped[int] = mapped_column(Integer, ForeignKey('episodes.id', ondelete="CASCADE"))
    rating: Mapped[float] = mapped_column(Float, default=0)

    users: Mapped["Users"] = relationship(back_populates='ratings_episodes')
    episodes: Mapped["Episodes"] = relationship(back_populates='ratings_episodes')