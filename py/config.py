import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data", "baci")
OUT_DIR = os.path.join(BASE_DIR, "out")

PRODUCT_CODES_FILE = os.path.join(DATA_DIR, "product_codes_HS92_V202601.csv")
BACI_GLOB = os.path.join(DATA_DIR, "BACI_HS92_Y*_V202601.csv")

TOP_N_PER_YEAR = 300
MIN_VALUE_KUSD = 0.0