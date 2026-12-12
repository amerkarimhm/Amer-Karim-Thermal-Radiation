/* Amer Karim - Thermal Radiation
 * What a hot surface radiates: the Stefan-Boltzmann power, the wavelength it
 * peaks at (Wien), the net exchange with a room, and the emissivity of a few
 * real surfaces. No DOM; runs in the page and in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports) {
    module.exports = factory();
  } else {
    root.ThermalRadiation = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SIGMA = 5.670374419e-8;   // W m^-2 K^-4
  var WIEN = 2.897771955e-3;    // m K

  var SURFACES = [
    { key: 'blackbody', label: 'جسم أسود', emissivity: 1.0 },
    { key: 'skin', label: 'جلد الإنسان', emissivity: 0.98 },
    { key: 'water', label: 'ماء', emissivity: 0.96 },
    { key: 'brick', label: 'طوب', emissivity: 0.90 },
    { key: 'aluminium', label: 'ألومنيوم مصقول', emissivity: 0.05 }
  ];

  function num(value, name) {
    var n = typeof value === 'string' ? Number(value) : value;
    if (typeof n !== 'number' || !isFinite(n)) {
      throw new TypeError(name + ' must be a number');
    }
    return n;
  }

  function kelvin(celsius) {
    return num(celsius, 'the temperature') + 273.15;
  }

  function checkKelvin(t, label) {
    if (t <= 0) {
      throw new Error((label || 'The temperature') + ' must be above absolute zero');
    }
    if (t > 100000) {
      throw new Error('That is far hotter than any surface this tool is meant for');
    }
    return t;
  }

  function checkEmissivity(value) {
    var e = num(value, 'the emissivity');
    if (e < 0 || e > 1) {
      throw new Error('The emissivity must be between 0 and 1');
    }
    return e;
  }

  function areaOf(areaM2) {
    var a = num(areaM2, 'the area');
    if (a <= 0) {
      throw new Error('The area must be above zero');
    }
    return a;
  }

  function sphereArea(radiusCm) {
    var r = num(radiusCm, 'the radius');
    if (r <= 0) {
      throw new Error('The radius must be above zero');
    }
    var m = r / 100;
    return 4 * Math.PI * m * m;
  }

  function radiated(celsius, areaM2, emissivity) {
    var t = checkKelvin(kelvin(celsius));
    var a = areaOf(areaM2);
    var e = checkEmissivity(emissivity);
    var power = e * SIGMA * a * Math.pow(t, 4);
    var peak = WIEN / t;
    return {
      temperatureK: t,
      temperatureC: t - 273.15,
      areaM2: a,
      emissivity: e,
      powerW: power,
      powerPerM2: e * SIGMA * Math.pow(t, 4),
      peakWavelengthM: peak,
      peakWavelengthNm: peak * 1e9
    };
  }

  function exchange(bodyC, roomC, areaM2, emissivity) {
    var body = checkKelvin(kelvin(bodyC), 'The body temperature');
    var room = checkKelvin(kelvin(roomC), 'The room temperature');
    var a = areaOf(areaM2);
    var e = checkEmissivity(emissivity);
    var net = e * SIGMA * a * (Math.pow(body, 4) - Math.pow(room, 4));
    return {
      bodyK: body,
      roomK: room,
      netW: net,
      losing: net > 0,
      perM2: e * SIGMA * (Math.pow(body, 4) - Math.pow(room, 4))
    };
  }

  function bandOf(nm) {
    if (nm < 10) return 'أشعة جاما';
    if (nm < 0.01) return 'أشعة سينية';
    if (nm < 380) return 'فوق بنفسجي';
    if (nm < 750) return 'ضوء مرئي';
    if (nm < 1e6) return 'تحت أحمر';
    return 'موجات دقيقة وراديوية';
  }

  function surfaces() {
    return SURFACES.map(function (s) {
      var r = radiated(37, 1, s.emissivity);
      return {
        key: s.key,
        label: s.label,
        emissivity: s.emissivity,
        powerW: r.powerW
      };
    });
  }

  return {
    constants: { sigma: SIGMA, wien: WIEN },
    surfaces: surfaces,
    surfaceList: SURFACES,
    kelvin: kelvin,
    sphereArea: sphereArea,
    radiated: radiated,
    exchange: exchange,
    bandOf: bandOf
  };
});
