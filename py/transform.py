import pandas as pd

from .config import MIN_VALUE_KUSD, TOP_N_PER_YEAR


def hs6_str(k: int) -> str:
    return str(int(k)).zfill(6)


def aggregate_year(df: pd.DataFrame, year: int, code_map: dict):
    by_k = df.groupby("k")
    grouped = pd.DataFrame({
        "value_kusd": by_k["v"].sum(),
        "qty_tons": by_k["q"].sum(min_count=1)
    }).reset_index()

    total_year_value = float(grouped["value_kusd"].sum())

    grouped = grouped.sort_values("value_kusd", ascending=False)

    if TOP_N_PER_YEAR is not None:
        grouped = grouped.head(TOP_N_PER_YEAR)

    grouped["year"] = year
    grouped["hs6"] = grouped["k"].apply(hs6_str)
    grouped["name"] = grouped["k"].apply(
        lambda kk: code_map.get(int(kk), "Unknown")
    )

    return grouped, total_year_value


def build_timeseries(product_space: pd.DataFrame) -> dict:
    years_sorted = sorted(product_space["year"].unique().tolist())
    by_year = []

    for y in years_sorted:
        sub = product_space[product_space["year"] == y] \
            .sort_values("value_kusd", ascending=False)

        by_year.append({
            "year": int(y),
            "products": [
                {
                    "k": int(row.k),
                    "hs6": row.hs6,
                    "name": row.name,
                    "v": float(row.value_kusd),
                    "q": float(row.qty_tons) if pd.notna(row.qty_tons) else None
                }
                for row in sub.itertuples(index=False)
            ]
        })

    return {
        "meta": {
            "top_n_per_year": TOP_N_PER_YEAR,
            "min_value_kusd": MIN_VALUE_KUSD,
            "units": {
                "v": "thousand USD",
                "q": "metric tons"
            },
            "source": "CEPII BACI HS92",
            "codes_file": "product_codes_HS92_V202601.csv"
        },
        "years": years_sorted,
        "data": by_year
    }


def build_top_products_overall(overall_totals: dict, code_map: dict) -> list:
    top_overall = sorted(overall_totals.items(),
                         key=lambda x: x[1],
                         reverse=True)

    return [
        {
            "k": int(k),
            "hs6": hs6_str(k),
            "name": code_map.get(int(k), "Unknown"),
            "value_kusd": float(v)
        }
        for k, v in top_overall[:1000]
    ]


def build_product_lookup(product_space: pd.DataFrame) -> list:
    lookup = product_space.groupby(
        ["k", "hs6", "name"], as_index=False
    ).agg(
        years_present=("year", "nunique"),
        total_value_kusd=("value_kusd", "sum"),
        avg_value_kusd=("value_kusd", "mean"),
        max_value_kusd=("value_kusd", "max")
    ).sort_values("total_value_kusd", ascending=False)

    return [
        {
            "k": int(r.k),
            "hs6": r.hs6,
            "name": r.name,
            "years_present": int(r.years_present),
            "total_value_kusd": float(r.total_value_kusd),
            "avg_value_kusd": float(r.avg_value_kusd),
            "max_value_kusd": float(r.max_value_kusd)
        }
        for r in lookup.itertuples(index=False)
    ]