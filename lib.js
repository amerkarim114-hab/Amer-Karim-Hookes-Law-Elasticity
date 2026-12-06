(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.HookeLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fin(x) { return typeof x === 'number' && isFinite(x); }

  // k from a known force and extension
  function springConstant(F, x) {
    if (!fin(F) || !fin(x)) return { ok: false, reason: 'Force and extension must be numbers.' };
    if (x === 0) return { ok: false, reason: 'The extension cannot be zero, because k = F / x.' };
    var k = Math.abs(F / x);
    if (!(k > 0)) return { ok: false, reason: 'That gives a spring constant of zero. Check the signs.' };
    return { ok: true, k: k, pe: 0.5 * k * x * x, work: 0.5 * Math.abs(F) * Math.abs(x) };
  }

  function extension(k, F) {
    if (!fin(k) || !(k > 0)) return { ok: false, reason: 'The spring constant must be a positive number.' };
    if (!fin(F)) return { ok: false, reason: 'The force must be a number.' };
    var x = F / k;
    return { ok: true, x: x, pe: 0.5 * k * x * x };
  }

  function springs(ks) {
    var i, ok = true, sum = 0, inv = 0;
    for (i = 0; i < ks.length; i++) { if (!fin(ks[i]) || !(ks[i] > 0)) { ok = false; break; } sum += ks[i]; inv += 1 / ks[i]; }
    if (!ok) return { ok: false, reason: 'Every spring constant must be a positive number.' };
    return { ok: true, parallel: sum, series: 1 / inv };
  }

  // Two springs side by side and end to end, with a load on each arrangement.
  function system(k1, k2, F) {
    if (!fin(k1) || !fin(k2) || !(k1 > 0) || !(k2 > 0)) return { ok: false, reason: 'Both spring constants must be positive numbers.' };
    if (!fin(F)) return { ok: false, reason: 'The load must be a number.' };
    var par = k1 + k2, ser = k1 * k2 / (k1 + k2);
    return {
      ok: true, par: par, ser: ser,
      xPar: F / par, xSer: F / ser,
      pePar: 0.5 * par * Math.pow(F / par, 2), peSer: 0.5 * ser * Math.pow(F / ser, 2),
      energyShared: 0.5 * F * (F / par) + 0.5 * F * (F / ser)
    };
  }

  // A wire under tension: F newtons, diameter in mm, original length and extension in mm.
  function wire(F, diameterMm, lengthMm, extensionMm) {
    if (!fin(F)) return { ok: false, reason: 'The force must be a number.' };
    if (!fin(diameterMm) || !(diameterMm > 0)) return { ok: false, reason: 'The diameter must be a positive number of millimetres.' };
    if (!fin(lengthMm) || !(lengthMm > 0)) return { ok: false, reason: 'The original length must be a positive number of millimetres.' };
    if (!fin(extensionMm) || extensionMm <= 0) return { ok: false, reason: 'The extension must be a positive number of millimetres.' };
    var area = Math.PI * Math.pow(diameterMm / 2, 2);      // mm^2
    var stress = Math.abs(F) / area;                        // N/mm^2 = MPa
    var strain = extensionMm / lengthMm;
    var E = stress / strain;                                // MPa
    return {
      ok: true, area: area, stress: stress, strain: strain, E: E, E_GPa: E / 1000,
      checkE: Math.abs(F) * lengthMm / (area * extensionMm) / 1000,
      stiffness: Math.abs(F) / extensionMm
    };
  }

  // Work done stretching a spring from x1 to x2.
  function workBetween(k, x1, x2) {
    if (!fin(k) || !(k > 0)) return { ok: false, reason: 'The spring constant must be positive.' };
    if (!fin(x1) || !fin(x2)) return { ok: false, reason: 'Both extensions must be numbers.' };
    return { ok: true, work: 0.5 * k * (x2 * x2 - x1 * x1) };
  }

  return { springConstant: springConstant, extension: extension, springs: springs, system: system, wire: wire, workBetween: workBetween };
});
