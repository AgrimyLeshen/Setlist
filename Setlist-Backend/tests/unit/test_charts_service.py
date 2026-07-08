from unittest.mock import patch, MagicMock

import pytest

from app.models.entries.albums import Albums
from app.models.entries.episodes import Episodes
from app.models.entries.singles import Singles
from app.models.entries.charts import Charts
from app.services.charts_service import ChartsService

SERVICE_MODULE = "app.services.charts_service"



def _charts_response(chart_ids):
    return {"data": [{"id": cid} for cid in chart_ids]}


def _album_detail(record_type="album", genre="Pop", duration=1234, release_date="2020-01-01",
                   label="Label", title="Album Title", artist_name="Artist", cover="cover.jpg"):
    return {
        "record_type": record_type,
        "genres": {"data": [{"name": genre}]} if genre else {"data": []},
        "duration": duration,
        "release_date": release_date,
        "label": label,
        "title": title,
        "artist": {"name": artist_name},
        "cover_medium": cover,
    }


def _mock_requests_get(charts_data, album_data_by_id):
    """side_effect-Funktion: liefert je nach URL entweder die Charts-Response
    oder die passende Album-Detail-Response."""

    def fake_get(url, *args, **kwargs):
        response = MagicMock()
        if url.startswith("https://api.deezer.com/chart"):
            response.json.return_value = charts_data
        else:
            album_id = int(url.rsplit("/", 1)[-1])
            response.json.return_value = album_data_by_id[album_id]
        return response

    return fake_get


def _make_entry(session, model, id, title="t"):
    entry = model(id=id, title=title, cover_medium="c", artist="a", genre="g",
                   type="album", duration=1, release_date="2020", label="l")
    session.add(entry)
    session.commit()
    return entry


def _make_chart(session, entry_id, type_):
    chart = Charts(entry_id=entry_id, type=type_)
    session.add(chart)
    session.commit()
    return chart


@pytest.fixture(autouse=True)
def app_context(app):
    with app.app_context():
        yield



class TestUpdateCharts:
    def test_clears_existing_charts_before_update(self, session):
        session.add(Charts(entry_id=999, type="album"))
        session.commit()

        charts_data = _charts_response([])

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(charts_data, {})):
            ChartsService.update_charts()

        assert session.query(Charts).filter_by(entry_id=999).first() is None

    def test_creates_album_chart_entry(self, session):
        charts_data = _charts_response([1])
        album_data = {1: _album_detail(record_type="album")}

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(charts_data, album_data)):
            ChartsService.update_charts()

        album = session.get(Albums, 1)
        assert album is not None
        assert album.title == "Album Title"

        chart = session.query(Charts).filter_by(entry_id=1).first()
        assert chart is not None
        assert chart.type == "album"

    def test_creates_single_chart_entry(self, session):
        charts_data = _charts_response([2])
        album_data = {2: _album_detail(record_type="single")}

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(charts_data, album_data)):
            ChartsService.update_charts()

        assert session.get(Singles, 2) is not None
        chart = session.query(Charts).filter_by(entry_id=2).first()
        assert chart.type == "single"

    def test_creates_ep_chart_entry(self, session):
        charts_data = _charts_response([3])
        album_data = {3: _album_detail(record_type="ep")}

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(charts_data, album_data)):
            ChartsService.update_charts()

        assert session.get(Episodes, 3) is not None
        chart = session.query(Charts).filter_by(entry_id=3).first()
        assert chart.type == "ep"

    def test_skips_items_without_id(self, session):
        charts_data = {"data": [{"not_an_id": 1}]}

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(charts_data, {})) as mock_get:
            ChartsService.update_charts()

        assert mock_get.call_count == 1
        assert session.query(Charts).count() == 0

    def test_does_not_duplicate_existing_entry_but_adds_chart_row(self, session):
        _make_entry(session, Albums, id=4, title="Existing")

        charts_data = _charts_response([4])
        album_data = {4: _album_detail(record_type="album", title="Refetched Title")}

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(charts_data, album_data)):
            ChartsService.update_charts()


        album = session.get(Albums, 4)
        assert album.title == "Existing"


        chart = session.query(Charts).filter_by(entry_id=4).first()
        assert chart is not None

    def test_adds_charts_row_for_each_chart_item(self, session):
        charts_data = _charts_response([5, 6])
        album_data = {
            5: _album_detail(record_type="album"),
            6: _album_detail(record_type="single"),
        }

        with patch(f"{SERVICE_MODULE}.requests.get",
                   side_effect=_mock_requests_get(charts_data, album_data)):
            ChartsService.update_charts()

        assert session.query(Charts).count() == 2


class TestGetCharts:
    def test_get_all_charts_returns_combined_records(self, session):
        _make_entry(session, Albums, id=10)
        _make_entry(session, Singles, id=11)
        _make_entry(session, Episodes, id=12)

        _make_chart(session, 10, "album")
        _make_chart(session, 11, "single")
        _make_chart(session, 12, "ep")

        result = ChartsService.get_all_charts()

        ids = {item["id"] for item in result}
        assert {10, 11, 12} <= ids
        assert len(result) == 3

    def test_get_all_charts_skips_unknown_type(self, session):
        _make_chart(session, 13, "compilation")

        result = ChartsService.get_all_charts()

        assert result == []

    def test_get_all_charts_skips_missing_entry(self, session):
        _make_chart(session, 14, "album")

        result = ChartsService.get_all_charts()

        assert result == []

    def test_get_album_charts_returns_only_albums(self, session):
        _make_entry(session, Albums, id=20)
        _make_entry(session, Singles, id=21)

        _make_chart(session, 20, "album")
        _make_chart(session, 21, "single")

        result = ChartsService.get_album_charts()

        ids = {item["id"] for item in result}
        assert ids == {20}

    def test_get_single_charts_returns_only_singles(self, session):
        _make_entry(session, Albums, id=22)
        _make_entry(session, Singles, id=23)

        _make_chart(session, 22, "album")
        _make_chart(session, 23, "single")

        result = ChartsService.get_single_charts()

        ids = {item["id"] for item in result}
        assert ids == {23}

    def test_get_episode_charts_returns_only_eps(self, session):
        _make_entry(session, Episodes, id=24)
        _make_entry(session, Singles, id=25)

        _make_chart(session, 24, "ep")
        _make_chart(session, 25, "single")

        result = ChartsService.get_episode_charts()

        ids = {item["id"] for item in result}
        assert ids == {24}

    def test_get_episode_charts_ignores_album_type_entries(self, session):

        _make_entry(session, Albums, id=26)
        _make_chart(session, 26, "album")

        result = ChartsService.get_episode_charts()

        assert result == []

    def test_get_all_charts_returns_empty_list_when_no_data(self, session):
        result = ChartsService.get_all_charts()
        assert result == []