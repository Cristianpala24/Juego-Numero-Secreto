import { crearPartida, intentar, puntaje } from './logica.js';

const $ = (id) => document.getElementById(id);
const leer = (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch { return 0; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };
let partida;
let racha = 0;
let sonido = false;
let audio;

function tono(frecuencia) {
  if (!sonido) return;
  audio ??= new AudioContext();
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.frequency.value = frecuencia; g.gain.value = 0.08;
  o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.15);
}

function pintar(mensaje) {
  $('mensaje').textContent = mensaje;
  $('rango').textContent = `Rango posible: ${partida.min} – ${partida.tope}`;
  $('restantes').textContent = partida.restantes;
  $('racha').textContent = racha;
  $('record').textContent = leer(`record-${partida.nivel}`);
  $('historial').replaceChildren(...partida.historial.map((n) => {
    const li = document.createElement('li');
    li.textContent = n === partida.secreto ? `${n} ✔` : `${n} ${n > partida.secreto ? '↓' : '↑'}`;
    return li;
  }));
  const activa = partida.estado === 'jugando';
  $('valor').disabled = $('probar').disabled = !activa;
}

function nueva() {
  partida = crearPartida($('nivel').value);
  $('valor').max = partida.max; $('valor').value = '';
  document.body.dataset.estado = 'jugando';
  pintar(`Adivina un número del 1 al ${partida.max}`);
  $('valor').focus();
}

$('formulario').addEventListener('submit', (e) => {
  e.preventDefault();
  const r = intentar(partida, Number($('valor').value));
  if (r.tipo === 'invalido') return pintar(`Escribe un número entero entre 1 y ${partida.max}.`);
  if (r.tipo === 'repetido') return pintar('Ya probaste ese número.');
  $('valor').value = '';
  if (partida.estado === 'ganada') {
    racha += 1;
    const puntos = puntaje(partida);
    if (puntos > leer(`record-${partida.nivel}`)) guardar(`record-${partida.nivel}`, puntos);
    tono(880); pintar(`🎉 ¡Acertaste! Era ${partida.secreto}. Ganas ${puntos} puntos.`);
  } else if (partida.estado === 'perdida') {
    racha = 0; tono(160); pintar(`Sin intentos. El número era ${partida.secreto}.`);
  } else {
    tono(r.cerca ? 520 : 300);
    pintar(`El número secreto es ${r.tipo}.${r.cerca ? ' 🔥 ¡Muy cerca!' : ''}`);
  }
  document.body.dataset.estado = partida.estado;
  if (partida.estado !== 'jugando') $('nueva').focus(); else $('valor').focus();
});
$('nueva').addEventListener('click', nueva);
$('nivel').addEventListener('change', () => { racha = 0; nueva(); });
$('sonido').addEventListener('click', (e) => { sonido = !sonido; e.target.setAttribute('aria-pressed', sonido); e.target.textContent = sonido ? '🔊 Sonido' : '🔇 Sonido'; });
nueva();
