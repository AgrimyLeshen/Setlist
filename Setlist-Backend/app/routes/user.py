from flask import Blueprint, request, current_app

from app import db, login_required
from app.models.listened_to.listened_to_singles import ListenedToSingles
from app.models.users import Users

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

@user.route('/add_listened', methods=['POST'])
@login_required
def add_listened(users: Users):
    data = request.get_json()
    single_id = data['id']
    if not single_id:
        return {"message": "Single id not provided"}, 400

    if not isinstance(single_id, int):
        return {"message": "Id must be an int"}, 400

    listened_to = ListenedToSingles(user_id = user.id, single_id = single_id)
    db.session.add(listened_to)
    db.session.commit()
    return {"message": "Single added successfully to ListenedTo"}, 201

@user.route('/get_listened_to', methods=['GET'])
@login_required
def get_listened_to(users: Users):
    entries = list(map(lambda it: it.single.title, user.listened_to))
    return {"entries": entries}
