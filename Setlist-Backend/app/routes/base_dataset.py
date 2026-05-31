from flask import Blueprint, jsonify

from app.services.base_dataset_service import BaseDatasetService

base_dataset = Blueprint('base_dataset',__name__)

@base_dataset.route('/fetch', methods=['GET'])
def get_base_data():
    dataset = BaseDatasetService.get_base_dataset()
    return jsonify(dataset)