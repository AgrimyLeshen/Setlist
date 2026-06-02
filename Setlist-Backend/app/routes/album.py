
from flask import Blueprint, jsonify
from app.services.album_service import AlbumService

album = Blueprint('album', __name__)

@album.route('/<album_id>', methods=['GET'])
def get_album(album_id):
    album_data = AlbumService.get_album(album_id)

    if not album_data:
        return {'message': 'No album found with that id could be found'}, 404
    print(type(album_data))
    print(album_data)
    return jsonify(album_data), 200