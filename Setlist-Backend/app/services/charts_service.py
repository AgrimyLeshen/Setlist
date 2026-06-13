import requests
from app.extensions import db
from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.models.entries.charts import Charts
from flask import current_app


charts_request_base = 'https://api.deezer.com/chart/0/albums'
album_request_base = 'https://api.deezer.com/album'
# ------------------------------------------------------------------------------------------------------------
# fetches the current chart albums, adds them if missing and gives them to the route in the requested batch
# ------------------------------------------------------------------------------------------------------------

class ChartsService:
    @staticmethod
    def update_charts():
        with current_app.app_context():
            db.session.query(Charts).delete()
            db.session.commit()

            response = requests.get(charts_request_base).json()
            charts = response.get('data', [])

            for chart in charts:
                album_id = chart.get('id')
                if not album_id:
                    continue

                album_request = f'{album_request_base}/{album_id}'
                data = requests.get(album_request).json()

                record_type = data.get('record_type', 'album')
                genres = data.get('genres', {}).get('data', [])
                if genres:
                    genre = genres[0].get('name')
                else:
                    genre = None
                duration = data.get('duration')
                release_date = data.get('release_date')
                label = data.get('label')

                if record_type == "album":
                    model = Albums
                elif record_type == "single":
                    model = Singles
                elif record_type == "ep":
                    model = Episodes

                if model:
                    if not db.session.get(model, album_id):
                        db.session.add(model(
                            id=album_id,
                            title=data.get("title"),
                            artist=data.get("artist", {}).get("name"),
                            cover_medium=data.get("cover_medium"),
                            type=record_type,
                            genre=genre,
                            duration=duration,
                            release_date=release_date,
                            label=label
                        ))
                db.session.add(Charts(
                    entry_id=album_id,
                    type=record_type
                ))

            db.session.commit()

            print("Charts updated")

    @staticmethod
    def get_all_charts():
        charts = db.session.query(Charts).all()
        print("CHARTS RAW:")
        print([(c.id, c.entry_id, c.type) for c in charts])
        result = []

        for chart in charts:
            entry = None

            if chart.type == 'album':
                entry = db.session.get(Albums, chart.entry_id)

            elif chart.type == 'single':
                entry = db.session.get(Singles, chart.entry_id)

            elif chart.type in ('ep', 'album'):
                entry = db.session.get(Episodes, chart.entry_id)

            else:
                continue

            if entry:
                result.append(entry.to_dict())

        return result

    @staticmethod
    def get_album_charts():
        charts = db.session.query(Charts).all()
        result = []

        for chart in charts:
            if chart.type == 'album':
                entry = db.session.get(Albums, chart.entry_id)

            else:
                continue

            if entry:
                result.append(entry.to_dict())

        return result

    @staticmethod
    def get_single_charts():
        charts = db.session.query(Charts).all()
        result = []

        for chart in charts:
            if chart.type == 'single':
                entry = db.session.get(Singles, chart.entry_id)

            else:
                continue

            if entry:
                result.append(entry.to_dict())

        return result

    @staticmethod
    def get_episode_charts():
        charts = db.session.query(Charts).all()
        result = []

        for chart in charts:
            if chart.type in ('ep', 'album'):
                entry = db.session.get(Episodes, chart.entry_id)

            else:
                continue

            if entry:
                result.append(entry.to_dict())

        return result

