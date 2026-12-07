import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guardarEnJsonBin } from '../src/jsonbin.js';
import { analizar } from '../src/analisis.js';
import { construirRespuesta } from '../src/encuesta.js';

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

test('conserva los 34 casos y los resultados del escenario A', () => {
  const informe = analizar(respuestasSimuladas);
  assert.deepEqual([informe.total.n, informe.total.pruebas, informe.total.episodios], [34, 31, 24]);
  assert.deepEqual([informe.grupos[1].promedio, informe.grupos[3].promedio], [6, 3.75]);
  assert.deepEqual([informe.grupos[1].postergaron, informe.grupos[3].postergaron], [1, 6]);
});
