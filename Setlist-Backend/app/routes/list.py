from flask import Blueprint, jsonify, request

from app import login_required, optional_login
from app.routes.user import login
from app.services.entry_service import EntryService
from app.services.list_service import ListService

list = Blueprint('list',__name__)

@list.route('/create', methods=['POST'])
@login_required
def create_list(user):
    data = request.get_json()

    if not data:
        return {
            "message": "No JSON body received"
        }, 400

    name = data.get('name')
    description = data.get('description')

    new_list = ListService.create_list(user, name, description)
    return jsonify({'message': 'List created successfully', 'list': new_list}), 201

@list.route('/<list_id>', methods=['PATCH'])
@login_required
def edit_list(user, list_id):
    data = request.get_json()
    if not data:
        return {"message": "No JSON body received"}, 400
    name = data.get('name')
    description = data.get('description')
    ListService.edit_list(user, list_id, name, description)
    return {'message': 'List edited successfully'}, 200

@list.route('/<list_id>', methods=['DELETE'])
@login_required
def delete_list(user, list_id):
    ListService.delete_list(user, list_id)
    return {'message': 'List deleted successfully'}, 200

@list.route('/<list_id>/entry/<entry_id>', methods=['POST'])
@login_required
def add_to_list(user, list_id, entry_id):
    ListService.add_to_list(user, list_id, entry_id)
    return {'message': 'Entry added successfully'}, 200

@list.route('/<list_id>/entry/<entry_id>', methods=['DELETE'])
@login_required
def delete_from_list(user, list_id, entry_id):
    ListService.delete_from_list(user, list_id, entry_id)
    return {'message': 'Entry deleted successfully'}, 200

@list.route('/content/<list_id>', methods=['GET'])
def get_list_content(list_id):
    page = request.args.get('page', 1, type=int)
    data = ListService.get_list_content(list_id, page)
    return jsonify(data)

@list.route('/newest', methods=['GET'])
@optional_login
def get_newest_lists(user):
    data = ListService.get_new_lists(user)
    return jsonify(data)

@list.route('/popular', methods=['GET'])
@optional_login
def get_popular_lists(user):
    data = ListService.get_popular_lists(user)
    return jsonify(data)

@list.route('/<list_id>/like', methods=['PATCH'])
@login_required
def like_list(user, list_id):
    ListService.like_list(user, list_id)
    return {'message': 'List liked successfully'}, 200

@list.route('/<list_id>/like', methods=['DELETE'])
@login_required
def unlike_list(user, list_id):
    ListService.unlike_list(user, list_id)
    return {'message': 'List unliked successfully'}, 200
