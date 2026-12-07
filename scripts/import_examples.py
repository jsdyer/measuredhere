"""Rebuild the three fixed lessons. Review any new edition before publication."""

import argparse, json, math, re
from datetime import date, timedelta
from pathlib import Path
from urllib.request import Request, urlopen

OUT = Path(__file__).resolve().parents[1] / "web/data"


def build(read):
    examples = []
    for key, place, code, station in [
        ("hfx", "Halifax", "00490", "5cebf1df3d0f4a073c4bbcbb"),
        ("yvr", "Vancouver", "07735", "5cebf1de3d0f4a073c4bb943"),
    ]:
        url = f"https://api-iwls.dfo-mpo.gc.ca/api/v1/stations/{station}/data?time-series-code=wlo&from=2025-01-01T00:00:00Z&to=2025-01-02T00:00:00Z"
        items = [
            dict(time=r["eventDate"], value=r["value"], row=r)
            for r in json.loads(read(key, url))
            if re.fullmatch("2025-01-01T..:00:00Z", r["eventDate"])
        ]
        examples.append(
            dict(
                id=key,
                kind="water",
                place=place + " · CHS " + code,
                url=url,
                about="https://www.tides.gc.ca/en/stations/" + code,
                field="wlo → value",
                unit="m",
                rows=items,
            )
        )
    url = "https://api.weather.gc.ca/collections/climate-hourly/items?CLIMATE_IDENTIFIER=7025251&datetime=2025-01-01T00:00:00Z/2025-01-02T00:00:00Z&limit=50&f=json"
    hours = json.loads(read("hour", url))
    items = [
        dict(time=r["UTC_DATE"] + "Z", value=r["TEMP"], row=r)
        for f in hours["features"]
        for r in [f["properties"]]
        if r["LOCAL_DATE"].startswith("2025-01-01 ")
        and str(r["CLIMATE_IDENTIFIER"]) == "7025251"
    ]
    examples.append(
        dict(
            id="air",
            kind="air",
            place="Montréal airport · 7025251",
            url=url,
            about="https://api.weather.gc.ca/collections/climate-hourly?f=html",
            field="TEMP",
            unit="°C",
            rows=items,
        )
    )
    url = "https://webtai.bipm.org/ftp/pub/tai/Circular-T/cirt/cirt.466"
    lines = read("cirt", url).decode("latin-1").splitlines()
    line = lambda pat: next(s.rstrip() for s in lines if re.match(pat, s))
    head = line(r"^\s*MJD\s+61309")
    row = line(r"^NRC\s+\(Ottawa\)")
    note = line(r"^\(3\) NRC")
    days = [int(n) for n in head.split()[1:9]]
    values = list(map(float, row.split()[2:13]))
    if (
        days != list(range(61309, 61345, 5))
        or len(values) != 11
        or "UTC-UTC(k)" not in "".join(lines)
    ):
        raise ValueError("Review Circular T layout")
    items = [
        dict(
            time=str(date(1858, 11, 17) + timedelta(days=d)) + "T00:00:00Z",
            value=values[i],
            row=dict(
                edition=466,
                mjd=d,
                header=head,
                record=row,
                note=note,
                combinedUncertaintyNs=values[-1],
            ),
        )
        for i, d in enumerate(days)
    ]
    examples.append(
        dict(
            id="clock",
            kind="clock",
            place="Ottawa · UTC(NRC)",
            url=url,
            about="https://www.bipm.org/en/time-ftp/circular-t",
            field="UTC − UTC(NRC)",
            unit="ns",
            rows=items,
        )
    )
    for e in examples:
        rows = e["rows"]
        rows.sort(key=lambda r: r["time"])
        if (
            len(rows) != (8 if e["kind"] == "clock" else 24)
            or len({r["time"] for r in rows}) != len(rows)
            or not all(math.isfinite(r["value"]) for r in rows)
        ):
            raise ValueError("Missing or duplicate observation")
    return examples


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--folder", type=Path)
    folder = p.parse_args().folder

    def read(key, url):
        if folder:
            return (folder / key).read_bytes()
        with urlopen(
            Request(
                url,
                headers={
                    "User-Agent": "CoolCode.ca Measured Here (+https://coolcode.ca/measuredhere/)"
                },
            ),
            timeout=90,
        ) as r:
            return r.read()

    result = build(read)
    (OUT / "readings.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    )
