import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { construirRespuesta, preguntas } from '../src/encuesta.js';
import { clave } from './clave.js';

const key = process.env.JSONBIN_MASTER_KEY;
const coleccion = process.env.JSONBIN_COLLECTION_ID;
const idValido = /^[a-f0-9]{24}$/i;
if (!key || !idValido.test(coleccion ?? '')) {
  console.error('Completa JSONBIN_MASTER_KEY y JSONBIN_COLLECTION_ID en .env.export.');
  process.exit(1);
}

async function obtener(ruta) {
  const respuesta = await fetch('https://api.jsonbin.io/v3' + ruta, {
    headers: { 'X-Master-Key': key },
    signal: AbortSignal.timeout(20_000),
  });
  if (!respuesta.ok) throw new Error('JSONBin respondió con el estado ' + respuesta.status + '. Revisa la clave, la colección y su cuota.');
  return respuesta.json();
}

const registros = new Map();
const cursores = new Set();
let cursor = null;
let omitidos = 0;
try {
  do {
    const bins = await obtener('/c/' + coleccion + '/bins' + (cursor ? '/' + cursor : ''));
    if (!Array.isArray(bins) || bins.some(bin => !idValido.test(bin.record))) throw new Error('La colección devolvió una página inválida.');
    const lotes = await Promise.all(bins.map(async bin => ({ bin, ...(await obtener('/b/' + bin.record + '/latest')) })));
    for (const { bin, record, metadata } of lotes) {
      if (!bin.private || !record?.idEnvio || record.version !== 1 || !Number.isFinite(Date.parse(metadata?.createdAt ?? bin.createdAt))) {
        omitidos++;
        continue;
      }
      if (registros.has(record.idEnvio)) continue;
      let datos;
      try {
        datos = construirRespuesta(record.respuestas);
      } catch {
        omitidos++;
        continue;
      }
      const { consentimiento, ...respuestas } = datos;
      const puntos = preguntas.map(({ key }) => Number(respuestas[key] === clave[key]));
      registros.set(record.idEnvio, {
        marcaTemporal: metadata?.createdAt ?? bin.createdAt,
        ...respuestas,
        puntos,
        totalSobre8: puntos.reduce((total, punto) => total + punto, 0),
      });
    }
    cursor = bins.length >= 10 ? bins.at(-1).record : null;
    if (cursor && cursores.has(cursor)) throw new Error('JSONBin repitió la página de resultados.');
    cursores.add(cursor);
  } while (cursor);

  const informe = { version: 1, respuestasSimuladas: [], respuestasFormulario: [...registros.values()] };
  await mkdir('exportaciones', { recursive: true });
  const fecha = new Date().toISOString().replace(/[:.]/g, '-');
  const archivo = resolve('exportaciones', 'respuestas-jsonbin-' + fecha + '.json');
  await writeFile(archivo, JSON.stringify(informe, null, 2) + '\n', { flag: 'wx' });
  console.log('Respuestas exportadas:', registros.size, '· Registros inválidos omitidos:', omitidos);
  console.log(archivo);
} catch (problema) {
  console.error('No se guardó la exportación:', problema.message);
  process.exitCode = 1;
}
