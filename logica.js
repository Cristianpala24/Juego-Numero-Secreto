// Lógica pura del juego (sin DOM), reutilizable y comprobable.
export const NIVELES = {
  facil: { max: 10, intentos: 5 },
  medio: { max: 50, intentos: 7 },
  dificil: { max: 100, intentos: 7 },
};

export function numeroAleatorio(max) {
  const limite = Math.floor(2 ** 32 / max) * max; // evita sesgo estadístico
  const caja = new Uint32Array(1);
  do { globalThis.crypto.getRandomValues(caja); } while (caja[0] >= limite);
  return (caja[0] % max) + 1;
}

export function crearPartida(nivel, secreto) {
  const { max, intentos } = NIVELES[nivel];
  return { nivel, max, restantes: intentos, secreto: secreto ?? numeroAleatorio(max), historial: [], min: 1, tope: max, estado: 'jugando' };
}

export function intentar(p, valor) {
  if (p.estado !== 'jugando') return { tipo: 'fin' };
  if (!Number.isInteger(valor) || valor < 1 || valor > p.max) return { tipo: 'invalido' };
  if (p.historial.includes(valor)) return { tipo: 'repetido' };
  p.historial.push(valor);
  p.restantes -= 1;
  if (valor === p.secreto) { p.estado = 'ganada'; return { tipo: 'acierto' }; }
  const tipo = valor > p.secreto ? 'menor' : 'mayor';
  if (tipo === 'menor') p.tope = Math.min(p.tope, valor - 1); else p.min = Math.max(p.min, valor + 1);
  if (p.restantes === 0) p.estado = 'perdida';
  return { tipo, cerca: Math.abs(valor - p.secreto) <= Math.ceil(p.max / 10) };
}

export const puntaje = (p) => (p.estado === 'ganada' ? (p.restantes + 1) * p.max : 0);
