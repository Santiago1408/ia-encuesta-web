import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarResultados } from '../worker/index.js';
import { instrumento } from '../src/instrumento.js';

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
  assert.equal(informe.respuestasFormulario.length, 1);
  assert.equal(informe.respuestasFormulario[0].puntos.length, 8);
  assert.equal(informe.respuestasFormulario[0].semestre, instrumento.semesters[0]);
  assert.ok(!JSON.stringify(informe).includes(env.JSONBIN_MASTER_KEY));
});
