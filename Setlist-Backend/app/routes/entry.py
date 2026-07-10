
from flask import Blueprint, jsonify, request

from app.services.comment_service import CommentService
from app.services.entry_service import EntryService
from app import login_required, optional_login
from app.services.interaction_service import InteractionService
from app.services.statistics_service import StatisticsService

entry = Blueprint('entry', __name__)

# --------------------------------------------------------------------------------------
# route for a single entry, including all needed information for the frontend
# --------------------------------------------------------------------------------------

@entry.route('/<album_id>', methods=['GET'])
def get_album(album_id):
    album_data = EntryService.get_album(album_id)

    if not album_data:
        return {'message': 'No album found with that id could be found'}, 404
    return jsonify(album_data), 200

@entry.route('/search' , methods=['GET'])
def search_album():
    query = request.args.get('q') if request.args.get('q') else ""
    search_results = EntryService.search(query)
    return jsonify(search_results), 200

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

@entry.route('/<album_id>/statistics' , methods=['GET'])
@optional_login
def get_album_statistics(user, album_id):
    data = StatisticsService.get_entry_statistics(user, album_id)
    return jsonify(data), 200

@entry.route('/<album_id>/comments' , methods=['GET'])
@optional_login
def get_all_comments(user, album_id):
    data = CommentService.get_all_comments(user, album_id)
    return jsonify(data), 200

@entry.route('/comments/popular' , methods=['GET'])
@optional_login
def get_popular_comments(user):
    data = CommentService.get_most_liked_comments(user)
    return jsonify(data), 200

@entry.route('/<album_id>/comments' , methods=['POST'])
@login_required
def post_new_comment(user, album_id):
    data = request.get_json()
    text = data.get('text')
    comment = CommentService.post_new_comment(user, album_id, text)
    return jsonify({'message': 'Comment added successfully', 'comment': comment}), 201

@entry.route('/<album_id>/comments/<comment_id>' , methods=['DELETE'])
@login_required
def delete_comment(user, album_id, comment_id):
    CommentService.delete_comment(user, album_id, comment_id)
    return {'message': 'Comment deleted successfully'}, 200

@entry.route('/<album_id>/comments/<comment_id>/like' , methods=['PATCH'])
@login_required
def like_comment(user, album_id, comment_id):
    CommentService.like_comment(user, album_id, comment_id)
    return {'message': 'Comment liked successfully'}, 200

@entry.route('/<album_id>/comments/<comment_id>/like' , methods=['DELETE'])
@login_required
def unlike_comment(user, album_id, comment_id):
    CommentService.unlike_comment(user, album_id, comment_id)
    return {'message': 'Comment unliked successfully'}, 200

