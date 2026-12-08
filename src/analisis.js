import { instrumento } from './instrumento.js';
import { preguntas } from './encuesta.js';

const grupos = [
  'Sin uso de IA', 'Uso de IA sin solicitud previa', 'Solicitud previa en menos de la mitad',
  'Solicitud previa en la mitad o más', 'Sin clasificación',
];
const sumar = valores => valores.reduce((a, b) => a + b, 0);
export const contar = (filas, coincide) => filas.filter(coincide).length;

export function analizar(respuestas) {
  const filas = respuestas.map(respuesta => {
    const puntos = preguntas.map((_, i) => [0, 1].includes(respuesta.puntos?.[i]) ? respuesta.puntos[i] : null);
    const completa = puntos.every(punto => punto !== null);
    const uso = instrumento.usage.indexOf(respuesta.solicitudPrevia);
    const accion = instrumento.actions.indexOf(respuesta.accionSinIA);
    const desenlace = instrumento.outcomes.indexOf(respuesta.resultadoSinIA);
    return {
      respuesta, puntos, completa,
      total: completa ? sumar(puntos) : null,
      incluida: completa && respuesta.ayudaDeclarada === instrumento.help[0],
      grupo: uso >= 0 && uso < 4 ? uso : 4,
      accion, desenlace,
      episodio: accion >= 0 && accion < 4 && desenlace >= 0 && desenlace < 4,
      sinEpisodio: accion === 4 && desenlace === 4,
    };
  });
  function resumir(base) {
    const incluidas = base.filter(fila => fila.incluida);
    const episodios = base.filter(fila => fila.episodio);
    const sinEpisodio = contar(base, fila => fila.sinEpisodio);
    return {
      n: base.length, pruebas: incluidas.length,
      promedio: incluidas.length ? sumar(incluidas.map(fila => fila.total)) / incluidas.length : null,
      perfectas: contar(incluidas, fila => fila.total === 8),
      distribucion: Array.from({ length: 9 }, (_, puntos) => contar(incluidas, fila => fila.total === puntos)),
      habilidades: instrumento.abilities.map((_, i) => sumar(incluidas.map(({ puntos }) => puntos[i] + puntos[i + 4]))),
      episodios: episodios.length, sinEpisodio,
      sinDato: base.length - episodios.length - sinEpisodio,
      postergaron: contar(episodios, ({ accion }) => accion === 2 || accion === 3),
      desenlaces: instrumento.outcomes.slice(0, 4).map((_, i) => contar(episodios, fila => fila.desenlace === i)),
    };
  }
  return {
    filas, total: resumir(filas),
    grupos: grupos.map((nombre, i) => ({ nombre, ...resumir(filas.filter(fila => fila.grupo === i)) })),
    incompletas: contar(filas, fila => !fila.completa),
    sinConfirmacion: contar(filas, fila => fila.completa && !fila.incluida),
    preguntas: preguntas.map(({ key }, i) => ({
      key,
      aciertos: contar(filas, fila => fila.incluida && fila.puntos[i] === 1),
      noSe: contar(filas, fila => fila.incluida && fila.respuesta[key] === 'No sé'),
      incorrectas: contar(filas, fila => fila.incluida && fila.puntos[i] === 0 && fila.respuesta[key] !== 'No sé'),
    })),
  };
}
