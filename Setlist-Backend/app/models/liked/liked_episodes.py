from sqlalchemy import ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.extensions import db


class LikedEpisodes(db.Model):
    __tablename__ = 'liked_episodes'
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey('users.id', ondelete="CASCADE"))
    episode_id: Mapped[int] = mapped_column(Integer, ForeignKey('episodes.id', ondelete="CASCADE"))

    users: Mapped["Users"] = relationship(back_populates='liked_episodes')
    episodes: Mapped["Episodes"] = relationship(back_populates='liked_episodes')