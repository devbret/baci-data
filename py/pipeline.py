import glob
import json
import os

import pandas as pd

from .config import BACI_GLOB, OUT_DIR, PRODUCT_CODES_FILE
from .loaders import load_product_codes, read_baci_file
from .transform import (
    aggregate_year,
    build_product_lookup,
    build_timeseries,
    build_top_products_overall,
)


def main():
    print("Loading product codes...")
    codes_df = load_product_codes(PRODUCT_CODES_FILE)
    code_map = dict(zip(codes_df["k"].astype(int), codes_df["name"]))

    baci_files = sorted(glob.glob(BACI_GLOB))
    if not baci_files:
        raise RuntimeError(f"No BACI files found matching: {BACI_GLOB}")

    yearly_rows = []
    yearly_totals = []
    overall_totals = {}

    for fp in baci_files:
        df = read_baci_file(fp)
        year = int(df["t"].iloc[0])

        grouped, total_year_value = aggregate_year(df, year, code_map)
        yearly_rows.append(grouped)

        yearly_totals.append({
            "year": year,
            "total_value_kusd": total_year_value
        })

        for k, v in zip(grouped["k"], grouped["value_kusd"]):
            k = int(k)
            overall_totals[k] = overall_totals.get(k, 0.0) + float(v)

        print(f"Processed {os.path.basename(fp)} -> year {year}, rows kept: {len(grouped)}")

    product_space = pd.concat(yearly_rows, ignore_index=True)

    product_space_timeseries = build_timeseries(product_space)
    top_products_overall = build_top_products_overall(overall_totals, code_map)
    year_totals_sorted = sorted(yearly_totals, key=lambda x: x["year"])
    product_lookup = build_product_lookup(product_space)

    os.makedirs(OUT_DIR, exist_ok=True)

    with open(os.path.join(OUT_DIR, "product_space_timeseries.json"), "w", encoding="utf-8") as f:
        json.dump(product_space_timeseries, f, ensure_ascii=False)

    with open(os.path.join(OUT_DIR, "top_products_overall.json"), "w", encoding="utf-8") as f:
        json.dump(top_products_overall, f, ensure_ascii=False)

    with open(os.path.join(OUT_DIR, "year_totals.json"), "w", encoding="utf-8") as f:
        json.dump(year_totals_sorted, f, ensure_ascii=False)

    with open(os.path.join(OUT_DIR, "product_lookup.json"), "w", encoding="utf-8") as f:
        json.dump(product_lookup, f, ensure_ascii=False)

    missing_names = (product_space["name"] == "Unknown").sum()
    total_rows = len(product_space)

    print(f"\nName coverage: {total_rows - missing_names}/{total_rows} matched.")
    if missing_names:
        print("Some HS6 codes did not match the product code file.")

    print("\nFinished. Files written to:", OUT_DIR)