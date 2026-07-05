from flask import Blueprint, jsonify

from app.services.charts_service import ChartsService

charts = Blueprint('charts',__name__)

# --------------------------------------------------------------------------------------
# a collection of entry data to work with at the beginning
# --------------------------------------------------------------------------------------

@charts.route('/get_all', methods=['GET'])
def get_all_charts():
    charts_data = ChartsService.get_all_charts()
    return jsonify(charts_data), 200

@charts.route('/get_albums', methods=['GET'])
def get_album_charts():
    charts_data = ChartsService.get_album_charts()
    return jsonify(charts_data), 200

@charts.route('/get_singles', methods=['GET'])
def get_single_charts():
    charts_data = ChartsService.get_single_charts()
    return jsonify(charts_data), 200

@charts.route('/get_episodes', methods=['GET'])
def get_episode_charts():
    charts_data = ChartsService.get_episode_charts()
    return jsonify(charts_data), 200