const positive = value => value > 0;
const any = () => true;
const nonzero = value => value !== 0;
const pi = Math.PI;

function elasticEnergy(stiffness, extension) {
  return 0.5 * stiffness * extension * extension;
}

function calibrate(force, extension) {
  const stiffness = Math.abs(force / extension);
  const energy = elasticEnergy(stiffness, extension);
  return [stiffness, energy, 0.5 * Math.abs(force) * Math.abs(extension)];
}

function stretch(stiffness, force) {
  const extension = force / stiffness;
  return [extension, elasticEnergy(stiffness, extension)];
}

function combine(stiffnesses) {
  const smallest = Math.min(...stiffnesses);
  const parallel = stiffnesses.reduce((sum, k) => sum + k, 0);
  const series = smallest / stiffnesses.reduce((sum, k) => sum + smallest / k, 0);
  return [parallel, series];
}

function pair(first, second, force) {
  const [parallel, series] = combine([first, second]);
  const [parallelExtension, parallelEnergy] = stretch(parallel, force);
  const [seriesExtension, seriesEnergy] = stretch(series, force);
  return [parallel, series, parallelExtension, seriesExtension, parallelEnergy, seriesEnergy,
    parallelEnergy + seriesEnergy];
}

function wire(force, diameter, length, extension) {
  const area = pi * (diameter / 2) ** 2;
  const stress = Math.abs(force) / area;
  const strain = extension / length;
  const modulus = stress / strain;
  return [area, stress, strain, modulus, modulus / 1000,
    Math.abs(force) * length / (area * extension) / 1000, Math.abs(force) / extension];
}

const fixed = {
  spring: [[nonzero, nonzero], calibrate],
  extension: [[positive, any], stretch],
  pair: [[positive, positive, any], pair],
  wire: [[any, positive, positive, positive], wire],
  work: [[positive, any, any], (k, x1, x2) => [elasticEnergy(k, x2) - elasticEnergy(k, x1)]],
};

export function calculate(mode, values) {
  if (!values.every(Number.isFinite)) throw new RangeError('INVALID_INPUT');
  let results;
  if (mode === 'springs') {
    if (values.length < 1 || values.length > 1000 || !values.every(positive)) throw new RangeError('INVALID_INPUT');
    results = combine(values);
  } else {
    if (!Object.hasOwn(fixed, mode)) throw new RangeError('UNKNOWN_MODE');
    const [rules, solve] = fixed[mode];
    if (values.length !== rules.length || values.some((value, i) => !rules[i](value))) throw new RangeError('INVALID_INPUT');
    results = solve(...values);
  }
  if (!results.every(Number.isFinite) || (mode === 'spring' && results[0] === 0) ||
      ((mode === 'pair' || mode === 'springs') && results[1] === 0)) throw new RangeError('OUT_OF_RANGE');
  return results;
}
