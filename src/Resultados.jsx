import { useState } from 'react';
import { analizar, contar } from './analisis.js';
import { habitos, preguntas } from './encuesta.js';
import { instrumento as i } from './instrumento.js';

const formatoDecimal = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const formatoPorcentaje = new Intl.NumberFormat('es-ES', { style: 'percent', maximumFractionDigits: 1 });
const formatoFecha = new Intl.DateTimeFormat('es-BO', {
  dateStyle: 'short', timeStyle: 'medium', timeZone: 'America/La_Paz', hourCycle: 'h23',
});
const decimal = valor => valor === null ? '—' : formatoDecimal.format(valor);
const porcentaje = (n, d) => d ? formatoPorcentaje.format(n / d) : '—';

function Tabla({ titulo, columnas, filas }) {
  return <div className="tabla" tabIndex={0} role="region" aria-label={titulo}>
    <table>
      <thead><tr>{columnas.map(columna => <th key={columna} scope="col">{columna}</th>)}</tr></thead>
      <tbody>{filas.map(([nombre, ...valores]) => <tr key={nombre}>
        <th scope="row">{nombre}</th>
        {valores.map((valor, posicion) => <td key={columnas[posicion + 1]}>{valor}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}

function Puntajes({ reporte, grupos }) {
  return <section className="panel bloque">
    <h2>Puntaje según la solicitud previa de soluciones</h2>
    <p className="suave">El promedio incluye pruebas completas en las que se declaró haber trabajado sin ayuda.</p>
    <div className="barras">{reporte.grupos.map((grupo, indice) => <div className="barra" key={grupo.nombre}>
      <div className="barra-titulo"><strong>{grupo.nombre}</strong><span>{grupo.pruebas} pruebas · {decimal(grupo.promedio)} / 8</span></div>
      <div className="pista" aria-hidden="true"><div className={indice === 3 ? 'destacada' : ''} style={{ width: `${(grupo.promedio ?? 0) * 12.5}%` }} /></div>
    </div>)}</div>
    <Tabla titulo="Puntajes y habilidades por grupo"
      columnas={['Grupo', 'Casos', 'Pruebas sin ayuda', 'Promedio / 8', 'Puntajes de 8', ...i.abilities]}
      filas={grupos.map(g => [g.nombre, g.n, g.pruebas, decimal(g.promedio), g.perfectas, ...g.habilidades.map(n => porcentaje(n, 2 * g.pruebas))])} />
    <p className="suave">{reporte.incompletas} ejercicios incompletos · {reporte.sinConfirmacion} pruebas completas sin confirmación de trabajo sin ayuda.</p>
  </section>;
}

function Episodios({ grupos, muestra }) {
  return <section className="panel bloque">
    <h2>Qué ocurrió cuando la IA no estaba disponible</h2>
    <p className="suave">Un episodio válido tiene una acción y un resultado informados. «Postergó o pasó a otra parte» describe la primera acción. Las columnas siguientes muestran cómo terminó la tarea.</p>
    <Tabla titulo="Diagnóstico por grupo"
      columnas={['Grupo', 'Episodios válidos', 'Postergó o pasó a otra parte', 'Resolvió por su cuenta', 'Resolvió con ayuda', 'Avanzó sin terminar', 'No avanzó', 'Sin episodio', 'Sin dato válido']}
      filas={grupos.map(g => [g.nombre, g.episodios, g.postergaron, ...g.desenlaces, g.sinEpisodio, g.sinDato])} />
    <div className="subtablas">
      <div><h3>Primera acción sin IA</h3>
        <Tabla titulo="Primera acción sin IA" columnas={['Acción declarada', 'Casos']}
          filas={i.actions.map(accion => [accion, contar(muestra, r => r.accionSinIA === accion)])} />
      </div>
      <div><h3>Ayuda durante los ejercicios</h3>
        <Tabla titulo="Ayuda durante los ejercicios" columnas={['Ayuda declarada', 'Casos']}
          filas={[...i.help.map(ayuda => [ayuda, contar(muestra, r => r.ayudaDeclarada === ayuda)]),
            ['Otro registro o sin respuesta', contar(muestra, r => !i.help.includes(r.ayudaDeclarada))]]} />
      </div>
    </div>
  </section>;
}

const etiquetas = [
  'Carrera', 'Semestre', 'Experiencia previa', 'Solicitud antes de intentar',
  'Última comprobación', 'Qué hizo sin IA disponible', 'Resultado sin IA disponible', 'Ayuda declarada',
];

function Registros({ filas }) {
  return <section className="panel bloque">
    <h2>Respuestas individuales</h2>
    <p className="suave">Abre un registro para ver las opciones marcadas. Las fechas se muestran en hora de Bolivia.</p>
    {filas.map(({ respuesta, total }, indice) => <details key={respuesta.marcaTemporal + '-' + indice} className="registro">
      <summary>
        <time dateTime={respuesta.marcaTemporal}>{formatoFecha.format(new Date(respuesta.marcaTemporal))}</time>
        <span>{respuesta.carrera} · {respuesta.semestre}</span>
        <strong>{total ?? '—'} / 8</strong>
      </summary>
      <dl>{[
        ...habitos.map(({ key }, indice) => [etiquetas[indice], respuesta[key]]),
        ...preguntas.map(({ key }) => [key, respuesta[key]]),
      ].map(([nombre, valor]) => <div key={nombre}><dt>{nombre}</dt><dd>{valor || '—'}</dd></div>)}</dl>
    </details>)}
  </section>;
}

export function Resultados({ datos }) {
  const [fuente, seleccionarFuente] = useState('respuestasFormulario');
  const [carrera, seleccionar] = useState('');
  const disponibles = datos[fuente];
  const muestra = carrera ? disponibles.filter(r => r.carrera === carrera) : disponibles;
  const reporte = analizar(muestra);
  const { total } = reporte;
  const grupos = [...reporte.grupos, { nombre: 'Total', ...total }];
  return <>
    <div className="filtros">
      <label>Origen <select value={fuente} onChange={e => seleccionarFuente(e.target.value)}>
        <option value="respuestasFormulario">Envíos reales</option>
        <option value="respuestasSimuladas">Datos simulados · Escenario A</option>
      </select></label>
      <label>Carrera <select value={carrera} onChange={e => seleccionar(e.target.value)}>
        <option value="">Todas las carreras</option>
        {i.careers.map(nombre => <option key={nombre}>{nombre}</option>)}
      </select></label>
      <span className="suave" aria-live="polite">
        {total.n} de {disponibles.length} {fuente === 'respuestasSimuladas' ? 'registros simulados' : 'envíos reales'}
      </span>
    </div>
    {muestra.length ? <>
      <div className="indicadores">{[
        ['Respuestas', total.n], ['Pruebas sin ayuda', total.pruebas],
        ['Promedio sobre 8', decimal(total.promedio)], ['Episodios válidos sin IA', total.episodios],
      ].map(([nombre, valor]) => <div key={nombre} className="panel indicador"><span>{nombre}</span><strong>{valor}</strong></div>)}</div>
      <Puntajes reporte={reporte} grupos={grupos} />
      <Episodios grupos={grupos} muestra={muestra} />
      <section className="panel bloque">
        <h2>Aciertos por pregunta y habilidad</h2>
        <div className="subtablas">
          <Tabla titulo="Aciertos por pregunta" columnas={['Pregunta', 'Aciertos', '«No sé»', '% de aciertos']}
            filas={reporte.preguntas.map(p => [p.key, p.aciertos, p.noSe, porcentaje(p.aciertos, total.pruebas)])} />
          <Tabla titulo="Aciertos por habilidad" columnas={['Habilidad', 'Aciertos', 'Respuestas esperadas', '% de aciertos']}
            filas={i.abilities.map((nombre, indice) => [nombre, total.habilidades[indice], 2 * total.pruebas, porcentaje(total.habilidades[indice], 2 * total.pruebas)])} />
        </div>
      </section>
      <Registros filas={reporte.filas} />
    </> : <div className="panel bloque"><h2>Aún no hay respuestas para esta selección</h2><p>Elige otra carrera o espera a que se reciban respuestas.</p></div>}
  </>;
}
