const crearBin = 'https://api.jsonbin.io/v3/b';

export async function guardarEnJsonBin({ accessKey, collectionId }, idEnvio, respuestas, solicitar = fetch) {
  if (!accessKey || !/^[a-f0-9]{24}$/i.test(collectionId ?? '')) {
    throw new Error('La encuesta todavía no está conectada con JSONBin.');
  }
  let respuesta;
  try {
    respuesta = await solicitar(crearBin, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Access-Key': accessKey,
        'X-Collection-Id': collectionId,
        'X-Bin-Private': 'true',
      },
      body: JSON.stringify({ version: 1, idEnvio, respuestas }),
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new Error('No se pudo conectar con JSONBin. Tus respuestas siguen aquí. Intenta de nuevo.');
  }
  if (respuesta.status === 401 || respuesta.status === 403) {
    throw new Error('JSONBin no autorizó el envío. Contacta a la persona responsable de la encuesta.');
  }
  if (!respuesta.ok) throw new Error('JSONBin no confirmó el envío. Puedes volver a intentar con tus respuestas.');
  const resultado = await respuesta.json().catch(() => null);
  if (!resultado?.metadata?.id || resultado.metadata.private !== true) {
    throw new Error('No se pudo confirmar el registro privado en JSONBin. Contacta a la persona responsable.');
  }
}
