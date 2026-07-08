from unittest.mock import patch, MagicMock

import pytest

from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.services.base_dataset_service import BaseDatasetService

SERVICE_MODULE = "app.services.base_dataset_service"


def _playlist_response(tracks):
    return {"tracks": {"data": tracks}}


def _track(album_id, album_title="Album Title", cover="cover.jpg", artist_name="Artist"):
    return {
        "album": {
            "id": album_id,
            "title": album_title,
            "cover_medium": cover,
        },
        "artist": {"name": artist_name},
    }


def _album_detail(record_type="album", genre="Pop", duration=1234, release_date="2020-01-01", label="Label"):
    return {
        "record_type": record_type,
        "genres": {"data": [{"name": genre}]} if genre else {"data": []},
        "duration": duration,
        "release_date": release_date,
        "label": label,
    }


def _mock_requests_get(playlist_data, album_data_by_id):
    """Gibt eine side_effect-Funktion zurück, die je nach URL entweder die
    Playlist-Response oder die passende Album-Detail-Response liefert."""

    def fake_get(url, *args, **kwargs):
        response = MagicMock()
        if url.startswith("https://api.deezer.com/playlist"):
            response.json.return_value = playlist_data
        else:
            album_id = int(url.rsplit("/", 1)[-1])
            response.json.return_value = album_data_by_id[album_id]
        return response

    return fake_get


@pytest.fixture(autouse=True)
def app_context(app):
    """initialize_dataset() öffnet selbst einen app_context, aber current_app
    muss trotzdem verfügbar sein, wenn die Fixture das nicht schon global tut."""
    with app.app_context():
        yield


class TestInitializeDataset:
    def test_skips_when_data_already_exists(self, session):
        session.add(Albums(id=1, title="t", cover_medium="c", artist="a", genre="g",
                            type="album", duration=1, release_date="2020", label="l"))
        session.commit()

        with patch(f"{SERVICE_MODULE}.requests.get") as mock_get:
            BaseDatasetService.initialize_dataset()
            mock_get.assert_not_called()

    def test_creates_album_record(self, session):
        playlist_data = _playlist_response([_track(album_id=1)])
        album_data = {1: _album_detail(record_type="album")}

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(playlist_data, album_data)):
            BaseDatasetService.initialize_dataset()

        result = session.get(Albums, 1)
        assert result is not None
        assert result.title == "Album Title"
        assert result.artist == "Artist"
        assert result.genre == "Pop"
        assert result.type == "album"
        assert result.duration == 1234
        assert result.release_date == "2020-01-01"
        assert result.label == "Label"

    def test_creates_single_record(self, session):
        playlist_data = _playlist_response([_track(album_id=2)])
        album_data = {2: _album_detail(record_type="single")}

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(playlist_data, album_data)):
            BaseDatasetService.initialize_dataset()

        assert session.get(Singles, 2) is not None
        assert session.get(Albums, 2) is None
        assert session.get(Episodes, 2) is None

    def test_creates_ep_record(self, session):
        playlist_data = _playlist_response([_track(album_id=3)])
        album_data = {3: _album_detail(record_type="ep")}

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(playlist_data, album_data)):
            BaseDatasetService.initialize_dataset()

        assert session.get(Episodes, 3) is not None

    def test_skips_unknown_record_type(self, session):
        playlist_data = _playlist_response([_track(album_id=4)])
        album_data = {4: _album_detail(record_type="compilation")}

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(playlist_data, album_data)):
            BaseDatasetService.initialize_dataset()

        assert session.get(Albums, 4) is None
        assert session.get(Singles, 4) is None
        assert session.get(Episodes, 4) is None

    def test_skips_tracks_without_album(self, session):
        playlist_data = _playlist_response([{"artist": {"name": "Artist"}}])

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(playlist_data, {})) as mock_get:
            BaseDatasetService.initialize_dataset()

        assert mock_get.call_count == 1
        assert session.query(Albums).count() == 0

    def test_deduplicates_same_album_from_multiple_tracks(self, session):
        playlist_data = _playlist_response([_track(album_id=5), _track(album_id=5)])
        album_data = {5: _album_detail(record_type="album")}

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(playlist_data, album_data)) as mock_get:
            BaseDatasetService.initialize_dataset()

        assert session.query(Albums).count() == 1

        assert mock_get.call_count == 2

    def test_genre_none_when_no_genres_present(self, session):
        playlist_data = _playlist_response([_track(album_id=7)])
        album_data = {7: _album_detail(record_type="album", genre=None)}

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(playlist_data, album_data)):
            BaseDatasetService.initialize_dataset()

        result = session.get(Albums, 7)
        assert result.genre is None

    def test_handles_multiple_different_albums(self, session):
        tracks = [_track(album_id=8, album_title="A"), _track(album_id=9, album_title="B")]
        playlist_data = _playlist_response(tracks)
        album_data = {
            8: _album_detail(record_type="album"),
            9: _album_detail(record_type="single"),
        }

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(playlist_data, album_data)):
            BaseDatasetService.initialize_dataset()

        assert session.get(Albums, 8) is not None
        assert session.get(Singles, 9) is not None


class TestGetBaseDataset:
    def test_returns_combined_records(self, session):
        session.add(Albums(id=10, title="a", cover_medium="c", artist="ar", genre="g",
                            type="album", duration=1, release_date="2020", label="l"))
        session.add(Singles(id=11, title="s", cover_medium="c", artist="ar", genre="g",
                             type="single", duration=1, release_date="2020", label="l"))
        session.add(Episodes(id=12, title="e", cover_medium="c", artist="ar", genre="g",
                              type="ep", duration=1, release_date="2020", label="l"))
        session.commit()

        result = BaseDatasetService.get_base_dataset()

        ids = {item["id"] for item in result}
        assert {10, 11, 12} <= ids
        assert len(result) == 3

    def test_returns_empty_list_when_no_data(self, session):
        result = BaseDatasetService.get_base_dataset()
        assert result == []