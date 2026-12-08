import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker, { cargarResultados } from '../worker/index.js';
import { instrumento } from '../src/instrumento.js';
import { analizar } from '../src/analisis.js';

test('el Worker consulta JSONBin y calcula los puntajes sin enviar la clave al informe', async () => {
  const id = 'a'.repeat(24);
  const env = { JSONBIN_MASTER_KEY: 'clave-de-prueba', JSONBIN_COLLECTION_ID: id };
  const respuestas = Object.fromEntries([
    ['carrera', instrumento.careers], ['semestre', instrumento.semesters],
    ['experienciaPrevia', instrumento.experience], ['solicitudPrevia', instrumento.usage],
    ['ultimaComprobacion', instrumento.check], ['accionSinIA', instrumento.actions],
    ['resultadoSinIA', instrumento.outcomes], ['ayudaDeclarada', instrumento.help],
    ...instrumento.exercises.flatMap(e => e.questions.map(q => [q.key, q.options])),
  ].map(([key, opciones]) => [key, opciones[0]]));
  respuestas.consentimiento = true;
  const llamadas = [];
  const solicitar = async (url, opciones) => {
    llamadas.push(url);
    assert.equal(opciones.headers['X-Master-Key'], env.JSONBIN_MASTER_KEY);
    return { ok: true, json: async () => url.endsWith('/bins')
      ? [{ record: id, private: true, createdAt: '2026-12-07T10:00:00Z' }]
      : { record: { version: 1, idEnvio: 'envio-1', respuestas }, metadata: { createdAt: '2026-12-07T10:00:00Z' } } };
  };
  const informe = await cargarResultados(env, solicitar);
  assert.equal(llamadas.length, 2);
  assert.deepEqual(Object.keys(informe).sort(), ['respuestas', 'version']);
  assert.equal(informe.version, 2);
  assert.equal(informe.respuestas.filter(respuesta => respuesta.origen === 'simulacion').length, 84);
  const enviosFormulario = informe.respuestas.filter(respuesta => respuesta.origen === 'formulario');
  assert.equal(enviosFormulario.length, 1);
  assert.equal(enviosFormulario[0].puntos.length, 8);
  assert.equal(enviosFormulario[0].semestre, instrumento.semesters[0]);
  assert.equal(analizar(informe.respuestas).total.n, 85);
  assert.ok(!JSON.stringify(informe).includes(env.JSONBIN_MASTER_KEY));
});

test('la ruta de resultados sirve la aplicación sin redirigir a encuesta', async () => {
  let ruta = '';
  const env = { ASSETS: { fetch: async request => {
    ruta = new URL(request.url).pathname;
    return new Response('<html>Encuesta</html>', { headers: { 'Content-Type': 'text/html' } });
  } } };
  const respuesta = await worker.fetch(new Request('https://ejemplo.test/resultados'), env);
  assert.equal(ruta, '/');
  assert.equal(respuesta.status, 200);
  assert.equal(respuesta.headers.get('X-Robots-Tag'), 'noindex');
  assert.equal(await respuesta.text(), '<html>Encuesta</html>');
});

test('el fallo de credenciales muestra el problema sin publicar la clave', async () => {
  const env = { JSONBIN_MASTER_KEY: 'clave-de-prueba', JSONBIN_COLLECTION_ID: 'a'.repeat(24) };
  await assert.rejects(
    cargarResultados(env, async () => ({ status: 401, ok: false })),
    error => error.message.includes('(401)') && !error.message.includes(env.JSONBIN_MASTER_KEY),
  );
});
