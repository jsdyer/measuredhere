# [Measured Here](https://coolcode.ca/measuredhere/)

Trace a harbour height, an airport temperature or Canada’s clock offset back to its published value. Change one assumption and download the calculation.

<!-- coolcode:guide -->
Choose Earth rotation to compare any two days since 1962 and trace the same calendar date across years. Move a harbour reference line, change the precision of an airport reading or shift the Canadian clock. Pick a real observation and download its published fields and your calculation together.
<!-- /coolcode:guide -->

Use Earlier and Later to step one saved observation at a time. Lowest and Highest inspect published values within the current harbour, temperature or clock series. Repeated presses cycle through tied readings. Changing the illustration setting does not change which observation ranks highest or lowest. The existing share link retains your selection.

## Reading the examples

The [CHS](https://www.tides.gc.ca/en/stations/00490) wlo examples retain the original object at each whole UTC hour. The [ECCC](https://api.weather.gc.ca/collections/climate-hourly?f=html) example retains each feature’s properties for a local standard day, including UTC and quality flags. These Canadian data contain information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada). Cite both the originating agency and this adaptation. Never use this historical illustration for navigation.

The [BIPM Circular T 466](https://webtai.bipm.org/ftp/pub/tai/Circular-T/cirt/cirt.466) example preserves the Ottawa line, MJD heading and step note. BIPM supplies the original time comparison. The sign is UTC minus UTC(NRC). The 2.9 ns combined uncertainty belongs to this edition. The visitor’s shift is exact for this illustration. Each JSON receipt names its publisher or licence, source URL, timestamp, field, original value and transformation. No measurement is live.

## Earth rotation

[Compare the length of two days](https://coolcode.ca/measuredhere/#series=rotation). Credit the International Earth Rotation and Reference Systems Service, [IERS EOP 20u24 C04 at 00 UTC](https://datacenter.iers.org/data/latestVersion/EOP_20u24_C04_one_file_1962-now.txt). The LOD field in seconds is the departure from a mean solar day of 86,400 SI seconds. A negative offset corresponds to faster rotation. Each estimate has a formal error from LOD Er. Do not use tiny differences for a significance test. The graphs describe Earth rotation, independently of sunrise, time zones and leap seconds. February 29 compares only leap years. A partial latest year includes published dates only.

## Expand or customize

The weekly Pages refresh and manual dispatch run `python3 scripts/rotation.py`. To validate an offline copy add `--file PATH`. The importer checks the 1962 start, consecutive MJDs, units, bounds, last date and previous coverage. Stored integers represent 0.1 microseconds since the reference for offset, and 0.1 microseconds for error. A failed check leaves the published record intact. Use the dated JSON beside the data for the latest check. The optional link includes both selected dates in its fragment, which a recipient can read. No dates are sent to IERS.



Change the starting series, index and control defaults in web/data/settings.json. For a new station or day, edit scripts/import_examples.py, review the returned station identifiers, units, local versus UTC dates, counts and flags, then run `python3 scripts/import_examples.py`. Alternatively use `--folder DIR` containing hfx, yvr, hour and cirt source responses. Add a new fixed edition alongside the old one for changed coverage. Review the chart ranges, clock scale, note, uncertainty, explanatory text and tests when changing an edition. Inspect web/data/readings.json before committing. These worked examples deliberately remain fixed.

## Build, test and publish

Use Python 3.12 and Node 24. The ordinary build requires no network. Install browser test support once with `python3 -m pip install -r tests/browser-requirements.txt` and `python3 -m playwright install chromium`.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

Commit the reviewed inputs, source, tests, tool.json and this guide. Push main with GitHub Pages set to GitHub Actions. Verify the published link and source dates. In the CoolCode hub follow docs/tool-lifecycle.md, import the guide with `python3 scripts/sync_guides.py --with-manifests --tool measuredhere`, regenerate README and check the catalogue, Worker and watchdog registrations. Assets stay project-relative. The final build adds the shared search navigation.

## Privacy

The browser downloads the same records for every search. The shared counter receives aggregate tool events. Following a link opens its destination. Review the selections in any link you choose to share.
