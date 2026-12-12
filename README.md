# Amer Karim — Thermal Radiation

Every warm surface radiates, and the power it radiates climbs with the fourth power of its absolute temperature. This page works out the power a surface radiates, the wavelength it peaks at, and the net exchange with a room, for a few real surfaces.

**Live page:** https://amerkarimhm.github.io/Amer-Karim-Thermal-Radiation/

## What it does

- **The radiated power.** The temperature, the area and the surface give the power in watts and per square metre, with the peak wavelength in nanometres and the kind of radiation it falls in.
- **The exchange with a room.** Body temperature against room temperature gives the net power, and says plainly whether the body is losing heat or taking it in.
- **Five real surfaces** at 37 °C and one square metre, from a black body down to polished aluminium, so the effect of emissivity is visible.

Every number comes from `lib.js`, the same file the test suite runs.

## The physics

    P = ε σ A T⁴            σ = 5.670374419 × 10⁻⁸ W m⁻² K⁻⁴
    λmax = b / T            b = 2.897771955 × 10⁻³ m K

The temperature must be in kelvin, which is why doubling the absolute temperature multiplies the power by sixteen and not by two. The Wien constant puts a body at 300 K at 9 659 nm, deep in the infrared, which is why a warm room reads as heat rather than light, while the Sun at 5 800 K peaks at about 500 nm, in the visible.

A body radiates and absorbs at the same time, so what leaves it is the difference:

    P(net) = ε σ A (T⁴ − T₀⁴)

A person at 37 °C with 1.8 m² of skin and an emissivity of 0.98 loses about 187 W to a room at 20 °C, and a colder body in a warm room takes heat in instead, which is what a thermometer reading below room temperature shows.

## Worked cases

- 1 m² of black body at 300 K: 459.3 W, peak 9 659 nm, infrared.
- The same surface at 600 K: 16 times the power.
- A person at 37 °C in a 20 °C room: 187 W net loss.

## What it does not do

No conduction or convection, no spectral distribution curve beyond the peak wavelength, no view factors or radiation between two surfaces. The emissivities are the usual textbook values for those materials.

## Why the numbers can be trusted

The suite in `test/radiation.test.mjs` covers 13 cases: both constants, the 459.3 W of a black body at 300 K, the sixteen-fold rise at twice the absolute temperature, the peak wavelength at 300 K and at 5 800 K, the halving with half the emissivity, the 187 W a person loses to a 20 °C room, a cold body taking heat in, the band names, the surface area of a sphere, every refusal (below absolute zero, a zero area, an emissivity above one, a zero radius, an absurd temperature, a word), the surface table, the library in a bare context, and that the page loads the same library with no second copy of the constants.

```bash
npm test
```

## Files

- `lib.js` — the physics, no DOM, works in the page and in Node.
- `index.html` — the page, three sections, Arabic labels, numbers isolated left to right.
- `test/radiation.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

MIT licensed.
