from unittest.mock import patch, MagicMock

import pytest

from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.services.entry_service import EntryService

SERVICE_MODULE = "app.services.entry_service"


def _album_api_data(id=1, title="Album Title", artist="Artist", cover="cover.jpg",
                     genre="Pop", record_type="album", label="Label", duration=1234,
                     release_date="2020-01-01"):
    return {
        "id": id,
        "title": title,
        "artist": {"name": artist},
        "cover_medium": cover,
        "genres": {"data": [{"name": genre}]} if genre else {"data": []},
        "record_type": record_type,
        "label": label,
        "duration": duration,
        "release_date": release_date,
    }


def _mock_response(status_code=200, json_data=None):
    response = MagicMock()
    response.status_code = status_code
    response.json.return_value = json_data
    return response


@pytest.fixture(autouse=True)
def app_context(app):
    with app.app_context():
        yield


class TestCreateEntry:
    def test_creates_album_entry(self, session):
        data = _album_api_data(id=1, record_type="album")

        with patch(f"{SERVICE_MODULE}.requests.get",
                   return_value=_mock_response(200, data)):
            result = EntryService.create_entry("album", 1)

        assert result is not None
        assert result["title"] == "Album Title"
        assert result["artist"] == "Artist"
        assert result["genre"] == "Pop"
        assert result["type"] == "album"
        assert result["duration"] == 1234
        assert result["release_date"] == "2020-01-01"
        assert result["label"] == "Label"

        stored = session.get(Albums, 1)
        assert stored is not None

    def test_creates_single_entry(self, session):
        data = _album_api_data(id=2, record_type="single")

        with patch(f"{SERVICE_MODULE}.requests.get",
                   return_value=_mock_response(200, data)):
            result = EntryService.create_entry("single", 2)

        assert result is not None
        assert session.get(Singles, 2) is not None
        assert session.get(Albums, 2) is None

    def test_creates_ep_entry(self, session):
        data = _album_api_data(id=3, record_type="ep")

        with patch(f"{SERVICE_MODULE}.requests.get",
                   return_value=_mock_response(200, data)):
            result = EntryService.create_entry("ep", 3)

        assert result is not None
        assert session.get(Episodes, 3) is not None

    def test_returns_none_for_unknown_type(self, session):
        data = _album_api_data(id=4, record_type="album")

        with patch(f"{SERVICE_MODULE}.requests.get",
                   return_value=_mock_response(200, data)) as mock_get:
            result = EntryService.create_entry("compilation", 4)

        assert result is None
        mock_get.assert_called_once()
        assert session.get(Albums, 4) is None
        assert session.get(Singles, 4) is None
        assert session.get(Episodes, 4) is None

    def test_returns_none_on_non_200_status(self, session):
        with patch(f"{SERVICE_MODULE}.requests.get",
                   return_value=_mock_response(404, None)):
            result = EntryService.create_entry("album", 5)

        assert result is None
        assert session.get(Albums, 5) is None

    def test_genre_none_when_no_genres_present(self, session):
        data = _album_api_data(id=6, record_type="album", genre=None)

        with patch(f"{SERVICE_MODULE}.requests.get",
                   return_value=_mock_response(200, data)):
            result = EntryService.create_entry("album", 6)

        assert result["genre"] is None
        assert session.get(Albums, 6).genre is None

    def test_requests_correct_deezer_url(self, session):
        data = _album_api_data(id=7, record_type="album")

        with patch(f"{SERVICE_MODULE}.requests.get",
                   return_value=_mock_response(200, data)) as mock_get:
            EntryService.create_entry("album", 7)

        mock_get.assert_called_once_with("https://api.deezer.com/album/7")


class TestGetAlbum:
    def test_returns_none_for_unknown_type(self, session):
        with patch(f"{SERVICE_MODULE}.requests.get") as mock_get:
            result = EntryService.get_album("compilation", 1)

        assert result is None
        mock_get.assert_not_called()

    def test_returns_existing_album_without_api_call(self, session):
        session.add(Albums(id=10, title="t", cover_medium="c", artist="a", genre="g",
                            type="album", duration=1, release_date="2020", label="l"))
        session.commit()

        with patch(f"{SERVICE_MODULE}.requests.get") as mock_get:
            result = EntryService.get_album("album", 10)

        assert result is not None
        assert result["id"] == 10
        mock_get.assert_not_called()

    def test_returns_existing_single_without_api_call(self, session):
        session.add(Singles(id=11, title="t", cover_medium="c", artist="a", genre="g",
                             type="single", duration=1, release_date="2020", label="l"))
        session.commit()

        with patch(f"{SERVICE_MODULE}.requests.get") as mock_get:
            result = EntryService.get_album("single", 11)

        assert result is not None
        mock_get.assert_not_called()

    def test_returns_existing_ep_without_api_call(self, session):
        session.add(Episodes(id=12, title="t", cover_medium="c", artist="a", genre="g",
                              type="ep", duration=1, release_date="2020", label="l"))
        session.commit()

        with patch(f"{SERVICE_MODULE}.requests.get") as mock_get:
            result = EntryService.get_album("ep", 12)

        assert result is not None
        mock_get.assert_not_called()

    def test_fetches_and_creates_album_when_missing(self, session):
        data = _album_api_data(id=13, record_type="album")

        with patch(f"{SERVICE_MODULE}.requests.get",
                   return_value=_mock_response(200, data)) as mock_get:
            result = EntryService.get_album("album", 13)

        assert result is not None
        assert result["title"] == "Album Title"
        mock_get.assert_called_once()
        assert session.get(Albums, 13) is not None

    def test_returns_none_when_fetch_fails(self, session):
        with patch(f"{SERVICE_MODULE}.requests.get",
                   return_value=_mock_response(404, None)):
            result = EntryService.get_album("album", 14)

        assert result is None
        assert session.get(Albums, 14) is None