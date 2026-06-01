# app/services/album_service.py

from app import db
from app.models.entries.albums import Albums


class AlbumService:

    @staticmethod
    def get_album():
        return Albums.query.get(album_id)
 
    @staticmethod
    def create_album(data):

        title = data.get("title")
        artist = data.get("artist")
        length = data.get("length")

        if not all([title, artist, length]):
            return {"message": "Missing data"}, 400

        existing = Albums.query.filter_by(
            title=title,
            artist=artist
        ).first()

        if existing:
            return {"message": "Album already exists"}, 409

        album = Albums(
            title=title,
            artist=artist,
            length=length
        )

        db.session.add(album)
        db.session.commit()

        return {
            "message": "Album created",
            "album_id": album.id
        }, 201
