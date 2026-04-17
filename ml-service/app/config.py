"""
Configuration settings for the ML Service.
"""
import os

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_DIR = os.path.join(BASE_DIR, "dataset")
SAVED_MODELS_DIR = os.path.join(BASE_DIR, "saved_models")
DEFAULT_DATASET = os.path.join(DATASET_DIR, "goodreads_books.csv")

# Model settings
MAX_FEATURES_TFIDF = 5000
TOP_N_DEFAULT = 10
MIN_RATING_THRESHOLD = 3.0
MIN_RATINGS_COUNT = 100

# Server settings
HOST = os.getenv("ML_HOST", "0.0.0.0")
PORT = int(os.getenv("ML_PORT", 8000))

# Ensure directories exist
os.makedirs(DATASET_DIR, exist_ok=True)
os.makedirs(SAVED_MODELS_DIR, exist_ok=True)
