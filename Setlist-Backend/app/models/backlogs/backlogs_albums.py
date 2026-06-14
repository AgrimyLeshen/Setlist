from sqlalchemy import ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.extensions import db


class BacklogsAlbums(db.Model):
    __tablename__ = 'backlogs_albums'
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey('users.id', ondelete="CASCADE"))
    album_id: Mapped[int] = mapped_column(Integer, ForeignKey('albums.id', ondelete="CASCADE"))
    rank: Mapped[int] = mapped_column(Integer, nullable=False)

    users: Mapped["Users"] = relationship(back_populates='backlogs_albums')
    albums: Mapped["Albums"] = relationship(back_populates='backlogs_albums')