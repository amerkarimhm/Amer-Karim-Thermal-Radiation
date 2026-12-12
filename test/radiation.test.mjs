import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import t from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

test('the Stefan constant and the Wien constant are the accepted values', () => {
  assert.ok(Math.abs(t.constants.sigma - 5.670374419e-8) < 1e-16);
  assert.ok(Math.abs(t.constants.wien - 2.897771955e-3) < 1e-12);
});

test('one square metre of black body at 300 K radiates 459.3 watts', () => {
  const r = t.radiated(26.85, 1, 1);
  assert.ok(Math.abs(r.powerW - 459.3003) < 0.001);
  assert.ok(Math.abs(r.temperatureK - 300) < 1e-9);
});

test('doubling the absolute temperature multiplies the power by sixteen', () => {
  const cool = t.radiated(26.85, 1, 1);
  const hot = t.radiated(326.85, 1, 1);
  assert.ok(Math.abs(hot.powerW / cool.powerW - 16) < 1e-9);
});

test('the peak wavelength follows Wien: about 9659 nm at 300 K and 500 nm at 5800 K', () => {
  assert.ok(Math.abs(t.radiated(26.85, 1, 1).peakWavelengthNm - 9659.24) < 0.01);
  const sun = t.radiated(5800 - 273.15, 1, 1);
  assert.ok(Math.abs(sun.peakWavelengthNm - 499.6) < 1);
});

test('half the emissivity is half the power at the same temperature', () => {
  const full = t.radiated(100, 1, 1);
  const half = t.radiated(100, 1, 0.5);
  assert.ok(Math.abs(half.powerW / full.powerW - 0.5) < 1e-12);
});

test('a person loses about 187 watts to a room at 20 degrees', () => {
  const r = t.exchange(37, 20, 1.8, 0.98);
  assert.ok(Math.abs(r.netW - 186.84) < 0.05);
  assert.equal(r.losing, true);
});

test('a colder body in a warm room takes heat in rather than losing it', () => {
  const r = t.exchange(10, 25, 1, 0.9);
  assert.ok(r.netW < 0);
  assert.equal(r.losing, false);
});

test('the peak wavelength names its band', () => {
  assert.equal(t.bandOf(t.radiated(26.85, 1, 1).peakWavelengthNm), 'تحت أحمر');
  assert.equal(t.bandOf(500), 'ضوء مرئي');
  assert.equal(t.bandOf(300), 'فوق بنفسجي');
});

test('a sphere of 10 cm radius has 0.1257 square metres of surface', () => {
  assert.ok(Math.abs(t.sphereArea(10) - 0.125664) < 1e-6);
});

test('the tool refuses nonsense rather than printing a number', () => {
  assert.throws(() => t.radiated(-300, 1, 1), /أكبر من الصفر المطلق/);
  assert.throws(() => t.radiated(20, 0, 1), /المساحة لازم تكون أكبر من صفر/);
  assert.throws(() => t.radiated(20, 1, 1.5), /بين 0 و1/);
  assert.throws(() => t.sphereArea(0), /نصف القطر لازم يكون أكبر من صفر/);
  assert.throws(() => t.radiated(200000, 1, 1), /أسخن بكتير/);
  assert.throws(() => t.exchange('abc', 20, 1, 1), /لازم يكون رقم/);
});

test('the surface table gives five real surfaces at body temperature', () => {
  const rows = t.surfaces();
  assert.equal(rows.length, 5);
  assert.equal(rows[0].key, 'blackbody');
  assert.ok(rows[0].powerW > rows[4].powerW * 10);
});

test('the library defines its global in a bare context with no module object', () => {
  const source = readFileSync(path.join(root, 'lib.js'), 'utf8');
  const sandbox = { globalThis: {} };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  assert.equal(typeof sandbox.globalThis.ThermalRadiation.radiated, 'function');
  assert.ok(Math.abs(sandbox.globalThis.ThermalRadiation.radiated(26.85, 1, 1).powerW - 459.3003) < 0.001);
});

test('the page loads the same library the tests run and holds no second copy of the constants', () => {
  const page = readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d{8}"><\/script>/);
  assert.match(page, /ThermalRadiation\.radiated/);
  assert.match(page, /ThermalRadiation\.exchange/);
  assert.doesNotMatch(page, /5\.670374419e-8/);
});
