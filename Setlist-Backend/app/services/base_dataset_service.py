import requests
from app.extensions import db
from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from flask import current_app

url = 'https://api.deezer.com/playlist/15355251883'
album_request_base = 'https://api.deezer.com/album'

# ------------------------------------------------------------------------------------------------------------
# fetches all songs from a personal created Deezer playlist, sorts them after their albums instead of songs,
# adds them to their correct db table and returns the album corrected data to the route
# ------------------------------------------------------------------------------------------------------------

class BaseDatasetService:
    @staticmethod
    def initialize_dataset():

        if db.session.query(Albums).first():
            print("Dataset already initialized.")
            return

        print("Initializing dataset from Deezer...")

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
                    'genre': 'genre',
                    'duration': 'duration',
                    'release_date': 'release_date',
                    'label': 'label',
                }

        corrected_albums = albums.copy()

        for album in list(albums.values()):
            album_id = album.get('id')
            album_request = f'{album_request_base}/{album_id}'

            data = requests.get(album_request).json()
            record_type = data.get('record_type')

            genres = data.get('genres', {}).get('data', [])
            if genres:
                genre = genres[0].get('name')
            else:
                genre = None

            duration = data.get('duration')
            release_date = data.get('release_date')
            label = data.get('label')

            album['type'] = record_type
            album['genre'] = genre
            album['duration'] = duration
            album['release_date'] = release_date
            album['label'] = label

        with current_app.app_context():
            for album in list(corrected_albums.values()):
                id = album.get('id')
                title = album.get('title')
                cover_medium = album.get('cover_medium')
                artist = album.get('artist')
                genre = album.get('genre')
                record_type = album.get('type')
                duration = album.get('duration')
                release_date = album.get('release_date')
                label = album.get('label')

                if record_type == 'album':
                    existing = db.session.get(Albums, album["id"])
                    if existing:
                        continue
                    value = Albums(
                        id=id,
                        title=title,
                        cover_medium=cover_medium,
                        artist=artist,
                        genre=genre,
                        type=record_type,
                        duration=duration,
                        release_date=release_date,
                        label=label

                    )
                elif record_type == 'single':
                    existing = db.session.get(Singles, album["id"])
                    if existing:
                        continue

                    value = Singles(
                        id=id,
                        title=title,
                        cover_medium=cover_medium,
                        artist=artist,
                        genre=genre,
                        type=record_type,
                        duration=duration,
                        release_date=release_date,
                        label=label
                    )
                elif record_type == 'ep':
                    existing = db.session.get(Episodes, album["id"])
                    if existing:
                        continue
                    value = Episodes(
                        id=id,
                        title=title,
                        cover_medium=cover_medium,
                        artist=artist,
                        genre=genre,
                        type=record_type,
                        duration=duration,
                        release_date=release_date,
                        label=label
                    )
                else:
                    continue

                db.session.add(value)

            db.session.commit()
        print(corrected_albums)


    @staticmethod
    def get_base_dataset():
        albums = db.session.query(Albums).all()
        singles = db.session.query(Singles).all()
        episodes = db.session.query(Episodes).all()

        result = []

        result.extend([a.to_dict() for a in albums])
        result.extend([s.to_dict() for s in singles])
        result.extend([e.to_dict() for e in episodes])

        return result
