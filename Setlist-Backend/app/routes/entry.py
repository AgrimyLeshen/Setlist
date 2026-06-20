
from flask import Blueprint, jsonify, request
from app.services.entry_service import EntryService
from app import login_required
from app.services.interaction_service import InteractionService

entry = Blueprint('entry', __name__)

# --------------------------------------------------------------------------------------
# route for a single entry, including all needed information for the frontend
# --------------------------------------------------------------------------------------

@entry.route('/<type>/<album_id>', methods=['GET'])
def get_album(type, album_id):
    album_data = EntryService.get_album(type, album_id)

    if not album_data:
        return {'message': 'No album found with that id could be found'}, 404
    return jsonify(album_data), 200

@entry.route('/<album_id>/like' , methods=['PATCH'])
@login_required
def like_album(user, album_id):
    InteractionService.like_entry(user, album_id)
    return {'message': 'Album liked successfully'}, 200

@entry.route('/<album_id>/like' , methods=['DELETE'])
@login_required
def unlike_album(user, album_id):
    InteractionService.unlike_entry(user, album_id)
    return {'message': 'Album unliked successfully'}, 200

@entry.route('/<album_id>/listen' , methods=['PATCH'])
@login_required
def listen_album(user, album_id):
    InteractionService.listen_to_entry(user, album_id)
    return {'message': 'Album listened successfully'}, 200

@entry.route('/<album_id>/listen' , methods=['DELETE'])
@login_required
def unlisten_album(user, album_id):
    InteractionService.unlisten_to_entry(user, album_id)
    return {'message': 'Album unlistened successfully'}, 200

@entry.route('/<album_id>/backlog' , methods=['PATCH'])
@login_required
def backlog_album(user, album_id):
    InteractionService.backlog_entry(user, album_id)
    return {'message': 'Album listened successfully'}, 200

@entry.route('/<album_id>/backlog' , methods=['DELETE'])
@login_required
def debacklog_album(user, album_id):
    InteractionService.debacklog_entry(user, album_id)
    return {'message': 'Album unlistened successfully'}, 200

@entry.route('/<album_id>/rate' , methods=['PATCH'])
@login_required
def rate_album(user, album_id):
    data = request.get_json()
    rating = data['rating']
    InteractionService.rate_entry(user, album_id, rating)
    return {'message': 'Album rated successfully'}, 200

@entry.route('/<album_id>/rating' , methods=['GET'])
def get_album_rating(album_id):
    data = EntryService.get_entry_rating(album_id)
    return jsonify(data), 200