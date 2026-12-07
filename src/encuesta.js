import { instrumento as i } from './instrumento.js';

export const preguntas = i.exercises.flatMap(({ questions }) => questions);

export const habitos = [
  ['carrera', '¿Qué carrera cursas en la UMSS?', i.careers],
  ['semestre', '¿Qué semestre cursas actualmente?', i.semesters],
  ['experienciaPrevia', 'Antes de entrar a la carrera, ¿habías practicado programación?', i.experience],
  ['solicitudPrevia', 'En tus tareas de programación de los últimos 14 días, ¿con qué frecuencia pediste a la IA una solución completa antes de intentar resolver la tarea por tu cuenta?', i.usage],
  ['ultimaComprobacion', 'La última vez que utilizaste código de una IA en una tarea de los últimos 14 días, ¿qué hiciste para comprobarlo?', i.check],
  ['accionSinIA', i.actionTitle, i.actions],
  ['resultadoSinIA', i.outcomeTitle, i.outcomes, 'Si no viviste la situación o no la recuerdas, marca la opción correspondiente.'],
  ['ayudaDeclarada', '¿Resolviste los dos ejercicios sin IA, buscadores ni ayuda de otras personas?', i.help, 'Marca lo que realmente usaste. Hacer anotaciones en papel no cuenta como ayuda.'],
].map(([key, title, options, help]) => ({ key, title, options, help }));

const campos = [...habitos, ...preguntas];

export function construirRespuesta(marcadas) {
  if (marcadas?.consentimiento !== true || campos.some(({ key, options }) => !options.includes(marcadas[key]))) {
    throw new Error('Completa el consentimiento y las preguntas antes de guardar.');
  }
  return {
    consentimiento: true,
    ...Object.fromEntries(campos.map(({ key }) => [key, marcadas[key]])),
  };
}
