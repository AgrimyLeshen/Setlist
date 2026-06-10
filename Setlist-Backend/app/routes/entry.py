
from flask import Blueprint, jsonify
from app.services.entry_service import EntryService

entry = Blueprint('entry', __name__)

# --------------------------------------------------------------------------------------
# route for a single album, including all needed information for the frontend
# --------------------------------------------------------------------------------------

@entry.route('/<type>/<album_id>', methods=['GET'])
def get_album(type, album_id):
    album_data = EntryService.get_album(type, album_id)

    if not album_data:
        return {'message': 'No album found with that id could be found'}, 404
    return jsonify(album_data), 200