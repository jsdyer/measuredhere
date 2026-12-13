"""Read the IERS C04 00 UTC observations. Store offsets and errors as 0.1 µs."""
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
import argparse
import json
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1] / 'web/data'
SOURCE = "https://datacenter.iers.org/data/latestVersion/EOP_20u24_C04_one_file_1962-now.txt"
START = date(1962, 1, 1)


def parse(raw):
    if "LOD(s)" not in raw[:1600] or "LOD Er" not in raw[:1600]:
        raise ValueError("Unrecognised C04 columns")
    offsets, errors = [], []
    for line in raw.splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        f = line.split()
        when = date(*map(int, f[:3]))
        if (len(f) != 21 or when != START + timedelta(days=len(offsets)) or
                int(f[3]) or Decimal(f[4]) != 37665 + len(offsets)):
            raise ValueError(f"Unexpected C04 record or gap on {when}")
        for field, low, dest in [(12, -100000, offsets), (20, 0, errors)]:
            n = Decimal(f[field]) * 10_000_000
            if not low <= n < 100000 or int(n) != n:
                raise ValueError(f"Unexpected LOD value on {when}")
            dest.append(int(n))
    if not offsets:
        raise ValueError("No C04 readings")
    return dict(first=START.isoformat(), last=when.isoformat(), source=SOURCE,
                offset=offsets, error=errors)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--file', type=Path)
    args = ap.parse_args()
    if args.file:
        raw = args.file.read_text()
    else:
        req = Request(SOURCE, headers={'User-Agent': 'CoolCode-MeasuredHere/1.0 (+https://coolcode.ca/measuredhere/)'})
        with urlopen(req, timeout=90) as response:
            raw = response.read(12_000_001).decode()
        if len(raw) > 12_000_000:
            raise ValueError("Oversize C04 response")
    data = parse(raw)
    now = datetime.now(timezone.utc).date()
    path = ROOT / 'rotation.json'
    if path.exists() and json.loads(path.read_text())['last'] > data['last']:
        raise ValueError("Source regressed, keeping previous edition")
    if not 0 <= (now - date.fromisoformat(data['last'])).days < 100:
        raise ValueError("Unexpected C04 coverage")
    data['checked'] = now.isoformat()
    path.write_text(json.dumps(data, separators=(',', ':')) + '\n')
    (ROOT / 'rotation-check.json').write_text(json.dumps({k: data[k] for k in ('first', 'last', 'checked')})+'\n')
    print(data['first'], data['last'], len(data['offset']), 'daily samples')


if __name__ == '__main__':
    main()
