import { useEffect, useRef, useState } from 'react';
import { instrumento as i } from './instrumento.js';
import { construirRespuesta, habitos } from './encuesta.js';

const secciones = ['Participación', 'Ejercicio A', 'Ejercicio B', 'Hábitos de uso'];

function Pregunta({ pregunta, valor, elegir }) {
  const { key, title, options, help } = pregunta;
  return <fieldset className="pregunta" aria-describedby={help ? key + '-ayuda' : undefined}>
    <legend>{title}</legend>
    {help && <p id={key + '-ayuda'} className="suave">{help}</p>}
    {options.map((opcion, indice) => <label className="opcion" key={opcion}>
      <input type="radio" name={key} value={opcion} required={indice === 0} checked={valor === opcion} onChange={() => elegir(key, opcion)} />
      <span>{opcion}</span>
    </label>)}
  </fieldset>;
}

function Ejercicio({ ejercicio, respuestas, elegir }) {
  const [enunciado, ...lineas] = ejercicio.code.split('\n');
  const nota = lineas.pop();
  return <>
    <p>{enunciado}</p>
    <div className="codigo">
      <span>Pseudocódigo</span>
      <pre tabIndex={0} aria-label={ejercicio.title}><code>{lineas.join('\n').trim()}</code></pre>
    </div>
    <p className="suave">{nota}</p>
    {ejercicio.questions.map(pregunta => <Pregunta key={pregunta.key} pregunta={pregunta} valor={respuestas[pregunta.key]} elegir={elegir} />)}
  </>;
}

export function Encuesta({ guardando, guardar }) {
  const [paso, avanzar] = useState(0);
  const [respuestas, actualizar] = useState({});
  const [completa, finalizar] = useState(false);
  const [error, mostrarError] = useState('');
  const titulo = useRef(null);
  const pulsado = useRef(false);
  const idEnvio = useRef(null);
  const alCambiarPaso = useRef(false);
  const ejercicio = paso === 1 || paso === 2 ? i.exercises[paso - 1] : null;
  const elegir = (key, valor) => {
    idEnvio.current = null;
    actualizar(previas => ({ ...previas, [key]: valor }));
  };

  useEffect(() => {
    if (alCambiarPaso.current) titulo.current?.focus();
  }, [paso, completa]);

  function mover(nuevoPaso) {
    alCambiarPaso.current = true;
    mostrarError('');
    avanzar(nuevoPaso);
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (pulsado.current) return;
    if (paso < secciones.length - 1) {
      mover(paso + 1);
      return;
    }
    mostrarError('');
    try {
      pulsado.current = true;
      idEnvio.current ??= crypto.randomUUID();
      await guardar(idEnvio.current, construirRespuesta(respuestas));
      alCambiarPaso.current = true;
      finalizar(true);
    } catch (problema) {
      mostrarError(problema.message || 'No se pudo guardar. Puedes volver a intentarlo con las mismas respuestas.');
    } finally {
      pulsado.current = false;
    }
  }

  return <div className="cuestionario">
    <aside className="panel progreso" aria-label="Progreso">
      <h2>Secciones</h2>
      <ol>{secciones.map((nombre, indice) => (
        <li key={nombre} aria-current={indice === paso && !completa ? 'step' : undefined}>
          <span aria-hidden="true">{indice < paso || completa ? '✓' : indice + 1}</span>{nombre}
        </li>
      ))}</ol>
    </aside>
    <section className="panel formulario">
      {completa ? <>
        <p className="etiqueta">Guardado</p>
        <h2 ref={titulo} tabIndex={-1}>Tu respuesta se registró</h2>
        <p>Gracias por participar en el estudio.</p>
      </> : <form onSubmit={enviar} aria-busy={guardando}>
        <p className="etiqueta">Sección {paso + 1} de {secciones.length}</p>
        <h2 ref={titulo} tabIndex={-1}>{ejercicio?.title ?? (paso === 0 ? 'Consentimiento y requisitos' : 'Sobre tus tareas de programación')}</h2>
        {paso === 0 && <>
          <p>Estudio académico de Josué Santiago García Gámez, estudiante de Ingeniería de Sistemas de la UMSS.</p>
          <p>Dirigido a estudiantes de 18 años o más, de primero a décimo semestre de Ingeniería de Sistemas o Ingeniería Informática de la UMSS, que ya hayan practicado ciclos y condiciones.</p>
          <p>La participación es voluntaria y no afecta tus calificaciones. Puedes cerrar el formulario antes de enviarlo. No se piden nombres, correos ni códigos universitarios. Los resultados del estudio se presentan de manera agrupada.</p>
          <div className="aviso"><strong>Para los ejercicios</strong><p>Resuelve ambos ejercicios por tu cuenta, sin IA, buscadores ni ayuda de otras personas. Puedes usar papel para tomar apuntes. Responde una sola vez. Si tienes dudas, contacta al responsable por el canal de la invitación.</p></div>
          <label className="opcion"><input type="checkbox" required checked={Boolean(respuestas.consentimiento)} onChange={e => elegir('consentimiento', e.target.checked)} />
            <span>Tengo 18 años o más, cumplo los requisitos y acepto participar voluntariamente.</span>
          </label>
        </>}
        {ejercicio && <Ejercicio key={paso} ejercicio={ejercicio} respuestas={respuestas} elegir={elegir} />}
        {paso === 3 && habitos.map(pregunta => <Pregunta key={pregunta.key} pregunta={pregunta} valor={respuestas[pregunta.key]} elegir={elegir} />)}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="botones">
          {paso > 0 && <button type="button" className="secundario" disabled={guardando} onClick={() => mover(paso - 1)}>Atrás</button>}
          <button type="submit" disabled={guardando}>{guardando ? 'Guardando…' : paso === 3 ? 'Guardar respuesta' : 'Continuar'}</button>
        </div>
      </form>}
    </section>
  </div>;
}
