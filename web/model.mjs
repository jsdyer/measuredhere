export const clean = (x) => Number(x.toFixed(7));
export function derive(e, r, k) {
  const v = r.value;
  if (e.kind === 'water') {
    const x = clean(v - k);
    return {
      result: x,
      unit: 'm',
      display:
        x.toFixed(3) +
        ' m above the new zero'.replace(
          'above',
          x < 0 ? 'relative to' : 'above',
        ),
      calculation:
        v +
        ' m − (' +
        k +
        ' m) = ' +
        x +
        ' m. Moving the reference leaves the water in place.',
      input: 'New zero in metres above local chart datum',
    };
  }
  if (e.kind === 'air') {
    const x =
      (Math.sign(v) * Math.round(Math.abs(v) * 10 ** k + 1e-8)) / 10 ** k;
    return {
      result: clean(x),
      unit: '°C',
      display: x.toFixed(k) + ' °C displayed',
      calculation:
        'Round ' +
        v +
        ' °C to ' +
        (k ? 'tenths' : 'whole degrees') +
        ', with ties away from zero. Display change ' +
        clean(x - v) +
        ' °C.',
      input: 'Decimal places',
    };
  }
  const x = clean(v - k);
  return {
    result: x,
    unit: 'ns',
    display: x + ' ns remaining difference',
    calculation:
      'UTC − (NRC + shift) = ' +
      v +
      ' − (' +
      k +
      ') = ' +
      x +
      ' ns. ' +
      (x < 0
        ? 'The shifted clock is ahead of UTC.'
        : x > 0
          ? 'The shifted clock is behind UTC.'
          : 'The central values agree.'),
    input: 'Hypothetical shift added to the NRC clock in nanoseconds',
  };
}
export function receipt(e, r, k) {
  return {
    series: e.place,
    source: e.url,
    field: e.field,
    utc: r.time,
    original: r.value,
    unit: e.unit,
    sourceRow: r.row,
    illustration: { setting: k, ...derive(e, r, k) },
    credit:
      e.kind === 'clock'
        ? 'BIPM Circular T 466, section 1'
        : 'Government of Canada · Open Government Licence – Canada',
    adaptedBy: 'CoolCode.ca',
  };
}

// Step through ties in the published series, independent of the display setting.
export function atExtreme(values, from, wantHigh) {
  const limit = wantHigh ? Math.max(...values) : Math.min(...values);
  const next = values.indexOf(limit, from + 1);
  return next >= 0 ? next : values.indexOf(limit);
}
