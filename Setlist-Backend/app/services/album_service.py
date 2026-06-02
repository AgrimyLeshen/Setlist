import requests

from app.extensions import db
from app.models.entries.albums import Albums

album_request_base = "https://api.deezer.com/album"


class AlbumService:

    @staticmethod
    def get_album(album_id):

        album = db.session.get(Albums, album_id)

        if album:
            return album.to_dict()

        return AlbumService.create_album(album_id)

    @staticmethod
    def create_album(album_id):

        response = requests.get(
            f"{album_request_base}/{album_id}"
        )

        if response.status_code != 200:
            return None

        data = response.json()

        album = Albums(
            id=data["id"],
            title=data["title"],
            artist=data["artist"]["name"],
            cover_medium=data["cover_medium"]
        )

        db.session.add(album)
        db.session.commit()


        return album.to_dict()
