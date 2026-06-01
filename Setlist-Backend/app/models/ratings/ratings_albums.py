from sqlalchemy import ForeignKey, Integer, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.extensions import db


class RatingsAlbums(db.Model):
    __tablename__ = 'ratings_albums'
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey('users.id', ondelete="CASCADE"))
    album_id: Mapped[int] = mapped_column(Integer, ForeignKey('albums.id', ondelete="CASCADE"))
    rating: Mapped[float] = mapped_column(Float, default= 0)

    users: Mapped["Users"] = relationship(back_populates='ratings_albums')
    albums: Mapped["Albums"] = relationship(back_populates='ratings_albums')