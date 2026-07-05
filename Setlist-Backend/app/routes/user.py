from flask import Blueprint, request, current_app, jsonify

from app import db, login_required
from app.models.listened_to.listened_to_singles import ListenedToSingles
from app.models.users import Users
from app.services.users_service import UsersService

user = Blueprint('user', __name__)

@user.route('/create', methods=['POST'])
def create_user():
    data = request.get_json()
    username = data['username']
    password = data['password']
    email = data['email']

    if not(username or password or email):
        return {"message": "Username or password or email not provided"}, 400

    if not isinstance(username, str) or not isinstance(password, str) or not isinstance(email, str):
        return {"message": "Values must be strings"}, 400

    if db.session.query(Users).filter_by(name = username).first():
        return {"message": "Username already exists"}, 400

    if db.session.query(Users).filter_by(email = email).first():
        return {"message": "Email already exists"}, 400

    user = Users(name = username, email = email)

    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    return {"message": "User created successfully"}, 201


@user.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    password = data['password']
    email = data['email']

    if not (password or email):
        return {"message": "Username or password or email not provided"}, 400

    if not isinstance(password, str) or not isinstance(email, str):
        return {"message": "Values must be strings"}, 400

    user = db.session.query(Users).filter_by(email = email).first()

    if not user or not user.check_password(password):
        return {"message": "Invalid credentials"}, 401

    token = current_app.password_service.generate_token(user.id)
    return {"token": token}, 200

@user.route('/me', methods=['GET'])
@login_required
def get_user_info(user):
    data = UsersService.get_user_information(user)
    return jsonify(data)

@user.route('/me/lists', methods=['GET'])
@login_required
def get_all_lists(user):
    data = UsersService.get_all_lists(user)
    return jsonify(data)

@user.route('/me/like' , methods=['GET'])
@login_required
def get_all_liked(user):
    page = request.args.get('page', 1, type=int)
    data = UsersService.get_all_liked_entries(user, page)
    return jsonify(data)

@user.route('/me/listen' , methods=['GET'])
@login_required
def get_all_listened(user):
    page = request.args.get('page', 1, type=int)
    data = UsersService.get_all_listened_entries(user, page)
    return jsonify(data)

@user.route('/me/backlogs' , methods=['GET'])
@login_required
def get_all_backlogs(user):
    page = request.args.get('page', 1, type=int)
    data = UsersService.get_all_backlogs_entries(user, page)
    return jsonify(data)

@user.route('/me/rated' , methods=['GET'])
@login_required
def get_all_rated(user):
    page = request.args.get('page', 1, type=int)
    data = UsersService.get_all_rated_entries(user, page)
    return jsonify(data)

@user.route('/me/statistics' , methods=['GET'])
@login_required
def get_user_statistics(user):
    data = UsersService.get_user_statistics(user)
    return jsonify(data)

@user.route('/me/lists/like' , methods=['GET'])
@login_required
def get_all_liked_lists(user):
    data = UsersService.get_all_liked_lists(user)
    return jsonify(data)
