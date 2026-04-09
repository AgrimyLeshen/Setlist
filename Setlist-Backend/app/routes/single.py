from flask import Blueprint, request

from app import db
from app.models.single import Single

single = Blueprint('single', __name__)

@single.route('/create', methods=['POST'])
def create_single():
    data = request.get_json()
    title = data['title']
    artist = data['artist']
    length = data['length']

    if not (title or artist or length):
        return {"message": "No valid data"}, 400

    if not isinstance(title, str) or not isinstance(artist, str) or not isinstance(length, int):
        return {"message": "Data not the right type"}, 400

    if db.session.query(Single).filter(Single.title == title, Single.artist == artist).first():
        return {"message": "Single already exists"}, 400

    single = Single(title=title, artist=artist, length=length)
    db.session.add(single)
    db.session.commit()
    return {"message": "Single created"}, 201