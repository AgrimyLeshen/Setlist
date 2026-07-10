import requests
from sqlalchemy import select, or_

from app.extensions import db
from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles


album_request_base = "https://api.deezer.com/album"

class EntryService:

    # --------------------------------------------------------------------------------------
    # returns wanted table entry with all its data to the route
    # --------------------------------------------------------------------------------------

    @staticmethod
    def get_album(id):

        type = None
        entry = None

        entry_data = db.session.get(Albums, id)
        if entry_data is not None:
            type = Albums

        entry_data = db.session.get(Singles, id)
        if entry_data is not None:
            type = Singles

        entry_data = db.session.get(Episodes, id)
        if entry_data is not None:
            type = Episodes

        if type is not None:
            entry = db.session.get(type, id)

        if entry:
            return entry.to_dict()

        return EntryService.create_entry(id)

    # -----------------------------------------------------------------------------------------------------------------
    # fetches data from Deezer with the wanted album ID and adds it to the table, then returns the entry to the route
    # -----------------------------------------------------------------------------------------------------------------

    @staticmethod
    def create_entry(album_id):

        response = requests.get(
            f"{album_request_base}/{album_id}"
        )

        if response.status_code != 200:
            return None

        data = response.json()
        type = data["record_type"]
        genres = data.get('genres', {}).get('data', [])
        if genres:
            genre = genres[0].get('name')
        else:
            genre = None

        if type == 'album':
            value = Albums(
                id=data["id"],
                title=data["title"],
                artist=data["artist"]["name"],
                cover_medium=data["cover_medium"],
                genre= genre,
                type=type,
                label=data["label"],
                duration=data["duration"],
                release_date=data["release_date"]
            )
        elif type == 'single':
            value = Singles(
                id=data["id"],
                title=data["title"],
                artist=data["artist"]["name"],
                cover_medium=data["cover_medium"],
                genre=genre,
                type=type,
                label=data["label"],
                duration=data["duration"],
                release_date=data["release_date"]
            )
        elif type == 'ep':
            value = Episodes(
                id=data["id"],
                title=data["title"],
                artist=data["artist"]["name"],
                cover_medium=data["cover_medium"],
                genre=genre,
                type=type,
                label=data["label"],
                duration=data["duration"],
                release_date=data["release_date"]
            )
        else:
            return None

        db.session.add(value)
        db.session.commit()

        return value.to_dict()

    @staticmethod
    def search(text: str):

        albums_list = db.session.scalars(select(Albums).where(or_(Albums.title.ilike(f'%{text}%'), Albums.artist.ilike(f'%{text}%')))).all()
        single_list = db.session.scalars(select(Singles).where(or_(Singles.title.ilike(f'%{text}%'), Singles.artist.ilike(f'%{text}%')))).all()
        episode_list = db.session.scalars(select(Episodes).where(or_(Episodes.title.ilike(f'%{text}%'), Episodes.artist.ilike(f'%{text}%')))).all()

        results_list = albums_list + single_list + episode_list
        results_list = [result.to_dict() for result in results_list]
        deezer_results = []

        if len(results_list) < 50:
            response = requests.get("https://api.deezer.com/search", params={"q": f'album:"{text}"'})
            print(response.json())
            if response.status_code == 200:
                deezer_results = [entry["album"] for entry in response.json()["data"]]
                deezer_results = [item for item in deezer_results if item["title"] not in {x["title"] for x in results_list}]
                deezer_results = list({album["id"]: album for album in deezer_results}.values())

        all_results = results_list + deezer_results
        allowed_keys = ["id", "title", "cover_medium"]

        filtered = [{k: v for k, v in x.items() if k in allowed_keys} for x in all_results]
        return filtered[:50]
