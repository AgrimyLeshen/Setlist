from sqlalchemy import ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.extensions import db


class ListenedToEpisodes(db.Model):
    __tablename__ = 'listened_to_episodes'
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey('users.id', ondelete="CASCADE"))
    episode_id: Mapped[int] = mapped_column(Integer, ForeignKey('episodes.id', ondelete="CASCADE"))
    rank: Mapped[int] = mapped_column(Integer, nullable=False)

    users: Mapped["Users"] = relationship(back_populates='listened_to_episodes')
    episodes: Mapped["Episodes"] = relationship(back_populates='listened_to_episodes')