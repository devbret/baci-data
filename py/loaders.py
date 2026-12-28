import os

import pandas as pd

from .config import MIN_VALUE_KUSD


def read_baci_file(path: str) -> pd.DataFrame:
    try:
        df = pd.read_csv(path, sep="\t")
        if df.shape[1] == 1:
            df = pd.read_csv(path)
    except Exception:
        df = pd.read_csv(path)

    required = {"t", "i", "j", "k", "v", "q"}
    missing = required - set(df.columns)
    if missing:
        raise ValueError(f"{path} missing columns: {missing}")

    df["t"] = pd.to_numeric(df["t"], errors="coerce").astype("Int64")
    df["k"] = pd.to_numeric(df["k"], errors="coerce").astype("Int64")
    df["v"] = pd.to_numeric(df["v"], errors="coerce")
    df["q"] = pd.to_numeric(df["q"], errors="coerce")

    df = df.dropna(subset=["t", "k", "v"])

    if MIN_VALUE_KUSD > 0:
        df = df[df["v"] >= MIN_VALUE_KUSD]

    return df


def load_product_codes(path: str) -> pd.DataFrame:
    if not os.path.exists(path):
        raise FileNotFoundError(f"Missing product codes file: {path}")

    codes = pd.read_csv(path)

    if "code" not in codes.columns or "description" not in codes.columns:
        raise ValueError(
            f"Expected columns 'code' and 'description' in {path}, found: {list(codes.columns)}"
        )

    codes["code"] = pd.to_numeric(codes["code"], errors="coerce").astype("Int64")
    codes["description"] = codes["description"].astype(str)

    codes = codes.dropna(subset=["code"])
    codes = codes.rename(columns={"code": "k", "description": "name"})
    codes = codes.drop_duplicates(subset=["k"], keep="first")

    return codes[["k", "name"]]