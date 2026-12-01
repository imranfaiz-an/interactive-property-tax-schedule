## Code to fetch NYC Pluto dataset and Propery Valuation and Assessment data

import os

import polars as pl
from dotenve import load_dotenv
from sodapy import Socrata

load_dotenv("../apis.env")

APP_TOKEN = os.getenv("SOCRATA_APP_TOKEN")


def get_client():

    socrata_domain = "data.cityofnewyork.us"
    client = Socrata(socrata_domain, app_token=APP_TOKEN, timeout=5000)

    return client


# -- Fetch PLUTO Data --#


# -- Fetch Valuation and Assessment data for 2027 --#
PROP_VALUATION_DATA_ID = "8y4t-faws"  # data has 11 million + rows


def get_assessment_data(year: int) -> list[dict]:
    data = []
    offset = 0
    limit = 50000

    client = get_client()
    while True:
        batch = client.get(
            PROP_VALUATION_DATA_ID,
            where=f"year='{year}'",
            limit=limit,
            offset=offset,
        )
        data.extend(batch)

        if len(batch) < limit:
            break

        offset += limit

    return data
