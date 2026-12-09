import marimo

__generated_with = "0.25.2"
app = marimo.App(width="medium")


@app.cell
def _():
    import marimo as mo
    import altair as alt
    import requests
    import polars as pl
    from sodapy import Socrata
    import os
    from dotenv import load_dotenv
    import polars.selectors as cs

    return Socrata, cs, load_dotenv, os, pl


@app.cell
def _(load_dotenv, os):
    load_dotenv("apis.env")
    APP_TOKEN = os.getenv('SOCRATA_APP_TOKEN')
    return (APP_TOKEN,)


@app.cell
def _(APP_TOKEN, Socrata):
    socrata_domain = 'data.cityofnewyork.us'

    client = Socrata(
        socrata_domain,
        app_token=APP_TOKEN,
        timeout=100
    )

    client
    return (socrata_domain,)


@app.cell
def _():
    socrata_ds_id = "8y4t-faws" # assessment data id
    return (socrata_ds_id,)


@app.cell
def _(APP_TOKEN, Socrata, socrata_domain, socrata_ds_id):
    val_data = []
    offset = 0
    limit = 50000

    client_new_limit = Socrata(
        socrata_domain,
        app_token=APP_TOKEN,
        timeout=5000
    )

    while True:
        batch = client_new_limit.get(socrata_ds_id, where="year='2027'", limit=limit, offset=offset)
        val_data.extend(batch)
        if len(batch) < limit:
            break
        offset += limit
    return (val_data,)


@app.cell
def _(pl, val_data):
    dof_df = pl.DataFrame(val_data).filter(pl.col("extracrdt")=="2026-05-15T00:00:00.000")
    return (dof_df,)


@app.cell
def _(dof_df, pl):
    dof_df_bbl = dof_df.with_columns(
        (pl.col("boro") + pl.col("block").str.zfill(5) + pl.col("lot").str.zfill(4)).alias("bbl")
    )
    return (dof_df_bbl,)


@app.cell
def _():
    tax_class_rates = {
        "1": .19972,
        "2": .12423,
        "3": .11119,
        "4": .10859
    } # 2027 class tax rates from DOF: https://www.nyc.gov/site/finance/property/property-tax-rates.page
    return (tax_class_rates,)


@app.cell
def _(cs, dof_df_bbl, pl, tax_class_rates):
    working_df = dof_df_bbl.filter(pl.col("fintxbtot")!="0").drop(cs.starts_with("cbn", "ten", "py")) # keeping final taxes for 2027

    working_df = working_df.with_columns(
        pl.when(pl.col("curtaxclass").str.starts_with("1")).then(tax_class_rates["1"])
        .when(pl.col("curtaxclass").str.starts_with("2")).then(tax_class_rates["2"])
        .when(pl.col("curtaxclass").str.starts_with("3")).then(tax_class_rates["3"])
        .when(pl.col("curtaxclass").str.starts_with("4")).then(tax_class_rates["4"])
        .alias("tax_rate")
    )

    working_df = working_df.with_columns(
        pl.when(pl.col("curtaxclass").str.starts_with("1")).then(1)
        .when(pl.col("curtaxclass").str.starts_with("2")).then(2)
        .when(pl.col("curtaxclass").str.starts_with("3")).then(3)
        .when(pl.col("curtaxclass").str.starts_with("4")).then(4)
        .alias("base_class")
    )

    working_df = working_df.with_columns(
        (pl.col("fintxbtot").cast(pl.Int64) -pl.col("fintxbextot").cast(pl.Int64)).alias("assessed_no_exemptions")
    ).with_columns(    (pl.col("assessed_no_exemptions")*pl.col("tax_rate")).round(4).alias("total_taxed"))
    return (working_df,)


@app.cell
def _(pl, working_df):
    working_df.select(pl.sum("total_taxed")) # verifying total tax amount matches what we expect from descriptive reports
    return


@app.cell
def _(pl, working_df):
    working_df.group_by("base_class").agg(pl.col("total_taxed").sum())
    return


@app.cell
def _(pl, working_df):
    working_df.with_columns(
        (pl.col('finacttot').cast(pl.Int64)/pl.col('finmkttot').cast(pl.Int64)).round(4).alias("assessment_rate")
    )['finmkttot', 'fintxbtot', 'assessment_rate', 'base_class', 'curtaxclass']
    return


@app.cell
def _(pl, working_df):
    rename_map = {
        "finmktland":   "market_land",
        "finmkttot":    "market_total",
        "finactland":   "as_actual_land",
        "finacttot":    "as_actual_total",
        "finactextot":  "actual_exempt",
        "fintrnland":   "transitional_land",
        "fintrntot":    "transitional_total",
        "fintrnextot":  "transitional_exempt",
        "fintxbtot":    "taxable_total",
        "fintxbextot":  "taxable_exempt",
    }

    working_df_renamed = working_df.rename(rename_map)
    working_df_renamed = working_df_renamed.with_columns(
        pl.col(list(rename_map.values())).cast(pl.Int64)
    )
    return (working_df_renamed,)


@app.cell
def _(pl, working_df_renamed):
    working_df_renamed.select("market_total", "total_taxed", "base_class").group_by("base_class").sum().with_columns((pl.col("total_taxed")/pl.col("market_total")).round(5).alias("etr"))
    return


@app.cell
def _(pl, working_df_renamed):
    working_df_renamed.group_by("base_class").len().with_columns((pl.col("len") / pl.sum("len")).round(4).alias("percent")).rename({"len": "value", "base_class":"id"}).with_columns(
        pl.concat_str(pl.lit("Class "), pl.col("id").cast(pl.Utf8)).alias("id")
    ).write_json("docs/class_counts_27.json")
    return


@app.cell
def _(pl):
    class_share_27 = pl.Series("class_share", [.1487, .3911, .0835, .3767])
    return (class_share_27,)


@app.cell
def _(class_share_27, pl, working_df_renamed):
    value_cols = ["market_total", "as_actual_total", "transitional_total"]

    result = (
        working_df_renamed
        .select(["base_class", *value_cols])
        .group_by("base_class")
        .sum()
        .rename({"base_class": "id"})
        .with_columns(pl.format("Class {}", pl.col("id")).alias("id"))
        # Percent of column total, computed from the raw sums before scaling
        .with_columns([
            (pl.col(c) / pl.col(c).sum()).round(2).alias(f"{c}_pct")
            for c in value_cols
        ])
        # Scale to billions
        .with_columns([
            (pl.col(c) / 1_000_000_000).round().alias(c)
            for c in value_cols
        ])
    ).sort("id").insert_column(-1, class_share_27)
    return (result,)


@app.cell
def _(result):
    result
    return


@app.cell
def _(result):
    result.write_json("docs/mat.json")
    return


if __name__ == "__main__":
    app.run()
