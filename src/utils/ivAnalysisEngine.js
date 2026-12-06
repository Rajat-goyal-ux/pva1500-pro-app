// Sanitize inputs against HTML/Script injection
export const sanitizeString = (str) => {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>'"]/g, '').trim();
};

export const parsePvaCsv = (text, fileName) => {
  if (!text || typeof text !== 'string') return null;

  // Support Windows (\r\n), Mac (\r), Linux (\n) line breaks
  const rawLines = text.split(/\r?\n|\r/).map(l => l.trim()).filter(Boolean);
  if (!rawLines.length) return null;

  // Detect delimiter (comma, semicolon, or tab)
  const firstLine = rawLines[0];
  let delimiter = ',';
  if (firstLine.includes(';')) delimiter = ';';
  else if (firstLine.includes('\t')) delimiter = '\t';

  let irr = null;
  let temp = null;
  let isc_meas = null;
  let voc_meas = null;
  let pmax_meas = null;
  let isSample = false;

  // Array to collect I-V curve datapoints if present in CSV
  const rawCurvePoints = [];

  rawLines.forEach(line => {
    const parts = line.split(delimiter).map(p => p.replace(/"/g, '').trim());
    if (parts.length < 2) return;

    const key = parts[0].toLowerCase();
    if (key === 'data type' && parts[1].toLowerCase() === 'synthetic training') isSample = true;
    const val = parts[1] === '' ? NaN : Number(parts[1]);

    // Flexible Irradiance matching
    if ((key.includes('irradiance') || key.includes('irr') || key === 'g') && Number.isFinite(val)) {
      if (irr === null) irr = val;
    }

    // Flexible Temperature matching
    if (!key.includes('ambient') && (key.includes('temperature') || key.includes('temp') || key === 'tmod' || key === 't_cell') && Number.isFinite(val)) {
      if (temp === null) temp = val;
    }

    // Flexible Isc matching
    if ((key.includes('isc') || key.includes('short circuit current')) && Number.isFinite(val)) {
      if (isc_meas === null) isc_meas = val;
    }

    // Flexible Voc matching
    if ((key.includes('voc') || key.includes('open circuit voltage')) && Number.isFinite(val)) {
      if (voc_meas === null) voc_meas = val;
    }

    // Flexible Pmax matching
    if ((key.includes('pmax') || key.includes('maximum power')) && Number.isFinite(val)) {
      if (pmax_meas === null) pmax_meas = val;
    }

    // Parse voltage/current data rows if numerical table
    const vVal = parts[0] === '' ? NaN : Number(parts[0]);
    const iVal = val;
    if (Number.isFinite(vVal) && Number.isFinite(iVal)) {
      rawCurvePoints.push({ v: vVal, i: iVal });
    }
  });

  // Measured endpoint rows can stand in for missing summary fields.
  for (const point of rawCurvePoints) {
    if (isc_meas === null && point.v === 0) isc_meas = point.i;
    if (voc_meas === null && point.i === 0) voc_meas = point.v;
  }

  if (!(irr > 0) || temp === null || !(isc_meas > 0) || !(voc_meas > 0)) {
    return null;
  }

  return {
    fileName: sanitizeString(fileName),
    irr,
    temp,
    isc_meas,
    voc_meas,
    pmax_meas,
    isSample
  };
};

export const calculateStcMetrics = (modules, stcSpecs) => {
  const {
    isc_stc,
    voc_stc,
    alpha,
    beta,
    stc_temp,
    tolerance
  } = stcSpecs;

  if (!Object.values(stcSpecs).every(Number.isFinite) || isc_stc <= 0 || voc_stc <= 0 || tolerance < 0) {
    return [];
  }

  const alphaFrac = alpha / 100;
  const betaFrac = beta / 100;

  const results = modules.map((mod, index) => {
    const dT = mod.temp - stc_temp;
    
    // Estimate expected field endpoints from reference specifications.
    const isc_exp = isc_stc * (mod.irr / 1000) * (1 + alphaFrac * dT);
    const voc_exp = voc_stc * (1 + betaFrac * dT);

    if (!Number.isFinite(isc_exp) || !Number.isFinite(voc_exp) || isc_exp <= 0 || voc_exp <= 0) {
      return null;
    }

    // Percentage Deviations
    const isc_dev = ((mod.isc_meas - isc_exp) / isc_exp) * 100;
    const voc_dev = ((mod.voc_meas - voc_exp) / voc_exp) * 100;
    if (!Number.isFinite(isc_dev) || !Number.isFinite(voc_dev)) return null;

    // Pass / Fail Evaluation
    const isc_pass = Math.abs(isc_dev) <= tolerance;
    const voc_pass = Math.abs(voc_dev) <= tolerance;
    const overall_pass = isc_pass && voc_pass;

    // Generate I-V Curve dataset points for visual plotting
    const curvePoints = generateIvCurvePoints(mod.voc_meas, mod.isc_meas, voc_exp, isc_exp);

    return {
      ...mod,
      id: `mod-${index + 1}`,
      idx: index + 1,
      isc_exp,
      voc_exp,
      isc_dev,
      voc_dev,
      isc_pass,
      voc_pass,
      overall_pass,
      curvePoints
    };
  });
  return results.includes(null) ? [] : results;
};

const generateIvCurvePoints = (vocMeas, iscMeas, vocExp, iscExp) => {
  const points = [];
  const steps = 15;
  for (let i = 0; i <= steps; i++) {
    const vMeas = (vocMeas / steps) * i;
    const vExp = (vocExp / steps) * i;
    
    const iMeas = Math.max(0, iscMeas * (1 - Math.pow(vMeas / vocMeas, 5.5)));
    const iExp = Math.max(0, iscExp * (1 - Math.pow(vExp / vocExp, 5.5)));
    
    const pMeas = vMeas * iMeas;
    const pExp = vExp * iExp;

    points.push({
      voltage: parseFloat(vMeas.toFixed(2)),
      expectedVoltage: parseFloat(vExp.toFixed(2)),
      currentMeas: parseFloat(iMeas.toFixed(2)),
      currentExp: parseFloat(iExp.toFixed(2)),
      powerMeas: parseFloat(pMeas.toFixed(2)),
      powerExp: parseFloat(pExp.toFixed(2))
    });
  }
  return points;
};
