import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, intentar, numeroAleatorio, puntaje } from '../logica.js';

test('el número aleatorio respeta el rango', () => {
  for (let i = 0; i < 2000; i++) { const n = numeroAleatorio(10); assert.ok(n >= 1 && n <= 10); }
});
test('da pistas y acota el rango', () => {
  const p = crearPartida('medio', 30);
  assert.equal(intentar(p, 40).tipo, 'menor');
  assert.equal(intentar(p, 20).tipo, 'mayor');
  assert.deepEqual([p.min, p.tope], [21, 39]);
});
test('no descuenta intentos inválidos ni repetidos', () => {
  const p = crearPartida('facil', 3);
  assert.equal(intentar(p, 0).tipo, 'invalido');
  assert.equal(intentar(p, 2.5).tipo, 'invalido');
  intentar(p, 5);
  assert.equal(intentar(p, 5).tipo, 'repetido');
  assert.equal(p.restantes, 4);
});
test('gana y pierde correctamente', () => {
  const g = crearPartida('facil', 7); intentar(g, 7); assert.equal(puntaje(g), 50);
  const p = crearPartida('facil', 10); [1, 2, 3, 4, 5].forEach((n) => intentar(p, n));
  assert.equal(p.estado, 'perdida'); assert.equal(intentar(p, 10).tipo, 'fin');
});
