import { construirRespuesta, preguntas } from '../src/encuesta.js';
import { clave } from '../scripts/clave.js';
import datosSimulados from '../datos/respuestas-simuladas.json' with { type: 'json' };

const idValido = /^[a-f0-9]{24}$/i;

export async function cargarResultados(env, solicitar = fetch) {
  if (!env.JSONBIN_MASTER_KEY || !idValido.test(env.JSONBIN_COLLECTION_ID ?? '')) {
    throw new Error('Falta configurar JSONBIN_MASTER_KEY y JSONBIN_COLLECTION_ID en el Worker.');
  }
  async function obtener(ruta) {
    const respuesta = await solicitar('https://api.jsonbin.io/v3' + ruta, {
      headers: { 'X-Master-Key': env.JSONBIN_MASTER_KEY },
      signal: AbortSignal.timeout(20000),
    });
    if (respuesta.status === 401 || respuesta.status === 403) {
      throw new Error('JSONBin rechazó la Master Key o el ID de colección (' + respuesta.status + '). Revisa la configuración del Worker.');
    }
    if (!respuesta.ok) throw new Error('JSONBin respondió con el estado ' + respuesta.status + '.');
    return respuesta.json();
  }

  const registros = new Map();
  const cursores = new Set();
  let cursor = null;
  do {
    const bins = await obtener('/c/' + env.JSONBIN_COLLECTION_ID + '/bins' + (cursor ? '/' + cursor : ''));
    if (!Array.isArray(bins) || bins.some(bin => !idValido.test(bin.record))) {
      throw new Error('La colección devolvió una página inválida.');
    }
    const lotes = await Promise.all(bins.map(async bin => ({ bin, ...(await obtener('/b/' + bin.record + '/latest')) })));
    for (const { bin, record, metadata } of lotes) {
      if (!bin.private || !record?.idEnvio || record.version !== 1 || registros.has(record.idEnvio)) continue;
      const marcaTemporal = metadata?.createdAt ?? bin.createdAt;
      if (!Number.isFinite(Date.parse(marcaTemporal))) continue;
      try {
        const { consentimiento, ...respuestas } = construirRespuesta(record.respuestas);
        const puntos = preguntas.map(({ key }) => Number(respuestas[key] === clave[key]));
        registros.set(record.idEnvio, {
          marcaTemporal, ...respuestas, puntos,
          totalSobre8: puntos.reduce((total, punto) => total + punto, 0),
          origen: 'formulario',
        });
      } catch { /* Ignorar registros incompletos o ajenos al formulario. */ }
    }
    cursor = bins.length >= 10 ? bins.at(-1).record : null;
    if (cursor && cursores.has(cursor)) throw new Error('JSONBin repitió una página.');
    cursores.add(cursor);
  } while (cursor);
  const respuestas = [
    ...registros.values(),
    ...datosSimulados.respuestasSimuladas.map(respuesta => ({ ...respuesta, origen: 'simulacion' })),
  ];
  respuestas.sort((a, b) => Date.parse(b.marcaTemporal) - Date.parse(a.marcaTemporal));
  return { version: 2, respuestas };
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/resultados' || pathname === '/resultados/') {
      const inicio = new URL('/', request.url);
      const pagina = await env.ASSETS.fetch(new Request(inicio, request));
      const encabezados = new Headers(pagina.headers);
      encabezados.set('X-Robots-Tag', 'noindex');
      return new Response(pagina.body, { status: pagina.status, headers: encabezados });
    }
    if (pathname !== '/api/resultados') return env.ASSETS.fetch(request);
    if (request.method !== 'GET') return new Response(null, { status: 405 });
    try {
      const datos = await cargarResultados(env);
      return Response.json(datos, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
    } catch (error) {
      return Response.json({ error: error.message }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
    }
  },
};
