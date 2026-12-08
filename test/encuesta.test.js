import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guardarEnJsonBin } from '../src/jsonbin.js';
import { analizar } from '../src/analisis.js';
import { construirRespuesta } from '../src/encuesta.js';
import { instrumento } from '../src/instrumento.js';
import { clave } from '../scripts/clave.js';

const { respuestasSimuladas } = JSON.parse(readFileSync(new URL('../datos/respuestas-simuladas.json', import.meta.url), 'utf8'));
const config = { accessKey: 'access-key-ficticia', collectionId: 'a'.repeat(24) };
const id = '8778274e-af56-40b4-8c47-c48c9741da3e';

test('publica solo la respuesta con clave de creación y solicita un bin privado', async () => {
  const datos = construirRespuesta({ ...respuestasSimuladas[0], consentimiento: true });
  await guardarEnJsonBin(config, id, datos, async (url, opciones) => {
    assert.equal(url, 'https://api.jsonbin.io/v3/b');
    assert.equal(opciones.method, 'POST');
    assert.equal(opciones.headers['X-Collection-Id'], config.collectionId);
    assert.equal(opciones.headers['X-Access-Key'], config.accessKey);
    assert.equal(opciones.headers['X-Bin-Private'], 'true');
    assert.ok(!('X-Master-Key' in opciones.headers));
    assert.ok(!('puntos' in datos) && !('totalSobre8' in datos));
    assert.deepEqual(JSON.parse(opciones.body), { version: 1, idEnvio: id, respuestas: datos });
    return Response.json({ metadata: { id: 'b'.repeat(24), private: true } });
  });
});

test('no confirma un envío sin permiso, sin conexión o sin bin privado', async () => {
  for (const [solicitar, error] of [
    [async () => new Response(null, { status: 403 }), /no autorizó/],
    [async () => { throw new TypeError('sin conexión'); }, /No se pudo conectar/],
    [async () => Response.json({ metadata: { id: 'b'.repeat(24), private: false } }), /registro privado/],
  ]) {
    await assert.rejects(guardarEnJsonBin(config, id, {}, solicitar), error);
  }
  await assert.rejects(guardarEnJsonBin({}, id, {}, () => assert.fail('No debe llamar al servicio')), /todavía no está conectada/);
});

test('las gráficas mantienen denominadores y categorías al filtrar', () => {
  const casos = respuestasSimuladas.filter(r => r.carrera === 'Ingeniería de Sistemas');
  const informe = analizar(casos);
  assert.equal(informe.total.distribucion.reduce((a, b) => a + b, 0), informe.total.pruebas);
  for (const grupo of informe.grupos) {
    assert.equal(grupo.distribucion.length, 9);
    assert.equal(grupo.distribucion.reduce((a, b) => a + b, 0), grupo.pruebas);
    for (let habilidad = 0; habilidad < 4; habilidad++) {
      assert.ok(grupo.habilidades[habilidad] <= 2 * grupo.pruebas);
    }
  }
  for (const pregunta of informe.preguntas) {
    assert.equal(pregunta.aciertos + pregunta.incorrectas + pregunta.noSe, informe.total.pruebas);
  }
  const sinPruebas = analizar([{ ...casos[0], ayudaDeclarada: instrumento.help[1] }]);
  assert.equal(sinPruebas.total.pruebas, 0);
  assert.equal(sinPruebas.total.promedio, null);
  assert.deepEqual(sinPruebas.total.distribucion, Array(9).fill(0));
});

test('conserva los 34 casos originales y agrega 50 simulaciones puntuadas de forma coherente', () => {
  const preguntas = instrumento.exercises.flatMap(ejercicio => ejercicio.questions);
  assert.equal(respuestasSimuladas.length, 84);
  for (const respuesta of respuestasSimuladas.slice(34)) {
    const puntos = preguntas.map(({ key, options }) => {
      assert.ok(options.includes(respuesta[key]), `Opción inválida: ${key}`);
      return Number(respuesta[key] === clave[key]);
    });
    assert.deepEqual(respuesta.puntos, puntos);
    assert.equal(respuesta.totalSobre8, puntos.reduce((total, punto) => total + punto, 0));
  }
  const informe = analizar(respuestasSimuladas);
  assert.deepEqual([informe.total.n, informe.total.pruebas, informe.total.episodios], [84, 78, 68]);
  const promedios = informe.grupos.slice(0, 4).map(grupo => grupo.promedio);
  assert.ok(Math.max(...promedios) - Math.min(...promedios) <= 1.5);
  assert.equal(informe.grupos[4].n, 2);
});
