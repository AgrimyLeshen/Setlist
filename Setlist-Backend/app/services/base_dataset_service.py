import requests
from app.extensions import db
from app.models.entries.albums import Albums
from flask import current_app

url = 'https://api.deezer.com/playlist/15209808403'
album_request_base = 'https://api.deezer.com/album'


# base data entries to work with

class BaseDatasetService:
    @staticmethod
    def get_base_dataset():

        with current_app.app_context():
            data = requests.get(url).json()
        tracks = data['tracks']['data']
        albums = {}

        for track in tracks:
            album = track.get('album')
            artist = track.get('artist').get('name')

            if not album:
                continue
            album_id = album.get('id')

            if album_id not in albums:
                albums[album_id] = {
                    'id': album_id,
                    'title': album['title'],
                    'cover_medium': album['cover_medium'],
                    'type': 'album',
                    'artist': artist,
                }

        corrected_albums = albums.copy()

        for album in list(albums.values()):
            album_id = album.get('id')
            album_request = f'{album_request_base}/{album_id}'

            data = requests.get(album_request).json()
            record_type = data.get('record_type')

            if not record_type or record_type not in ['single', 'album']:
                continue

            corrected_albums[album_id]['type'] = record_type
        with current_app.app_context():
            for album in list(corrected_albums.values()):
                title = album.get('title')
                cover_medium = album.get('cover_medium')
                artist = album.get('artist')

                value = Albums(
                    title=title,
                    cover_medium=cover_medium,
                    artist=artist,
                )
                db.session.add(value)

            db.session.commit()

        return corrected_albums
