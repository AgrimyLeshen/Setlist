import json

from flask import Blueprint, jsonify

from services import album_service

album = Blueprint('album', __name__)

@album.route('/create', methods=['POST'])
def create_album():
    pass
@album.route('/<int: album_id>', methods=['GET'])
def get_album():
    album_data = album_service.get_album()
    return jsonify(album_data)