import requests

url = 'https://api.deezer.com/playlist/15209808403'
album_request_base = 'https://api.deezer.com/album'

class BaseDatasetService:
    @staticmethod
    def get_dataset():
        data = requests.get(url).json()
        tracks = data['tracks']['data']
        albums = {}

        for track in tracks:
            album = track.get('album')

            if not album:
                continue
            album_id = album.get('id')

            if album_id not in albums:
                albums[album_id] = {
                    'id': album_id,
                    'title': album['title'],
                    'cover_medium': album['cover_medium'],
                    'type': 'album'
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

        return corrected_albums



