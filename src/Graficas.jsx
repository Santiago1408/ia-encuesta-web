import { instrumento } from './instrumento.js';

const porcentaje = (n, d) => d ? `${(100 * n / d).toFixed(1).replace('.', ',')} %` : '—';
const rangos = [
  { nombre: '0–3', desde: 0, hasta: 3, clase: 'bajo' },
  { nombre: '4–5', desde: 4, hasta: 5, clase: 'medio' },
  { nombre: '6–8', desde: 6, hasta: 8, clase: 'alto' },
];
const categorias = [
  { nombre: 'Correcta', clave: 'aciertos', clase: 'alto' },
  { nombre: 'Incorrecta', clave: 'incorrectas', clase: 'medio' },
  { nombre: 'No sé', clave: 'noSe', clase: 'bajo' },
];

function Leyenda({ elementos }) {
  return <ul className="leyenda" aria-label="Leyenda">{elementos.map(({ nombre, clase }) =>
    <li key={nombre}><span className={'muestra ' + clase} aria-hidden="true" />{nombre}</li>)}</ul>;
}

export function Histograma({ total }) {
  const maximo = Math.max(1, ...total.distribucion);
  return <section className="panel bloque">
    <h2>Distribución de puntajes</h2>
    <p className="suave">{total.pruebas} pruebas completas declaradas sin ayuda · promedio {total.promedio === null ? '—' : total.promedio.toFixed(2).replace('.', ',')} / 8. Cada barra indica cuántas pruebas obtuvieron ese puntaje.</p>
    {total.pruebas ? <div className="histograma" role="img" aria-label={'Puntajes sobre 8: ' + total.distribucion.map((n, puntos) => `${puntos} puntos, ${n} pruebas`).join('; ')}>
      {total.distribucion.map((n, puntos) => <div className="columna-puntaje" key={puntos} aria-hidden="true">
        <span>{n}</span><div className="columna-pista"><div style={{ height: `${100 * n / maximo}%` }} /></div><strong>{puntos}</strong>
      </div>)}
    </div> : <p>No hay pruebas elegibles en esta selección.</p>}
  </section>;
}

export function DistribucionGrupos({ grupos }) {
  return <section className="panel bloque">
    <h2>Distribución de puntajes por hábito de solicitud</h2>
    <p className="suave">Porcentaje de pruebas completas declaradas sin ayuda dentro de cada grupo. Los rangos agrupan puntajes sobre 8; las cantidades se muestran debajo de cada barra.</p>
    <Leyenda elementos={rangos} />
    <div className="filas-grafica">{grupos.map(grupo => {
      const segmentos = rangos.map(({ nombre, desde, hasta, clase }) => ({
        nombre, clase, n: grupo.distribucion.slice(desde, hasta + 1).reduce((suma, n) => suma + n, 0),
      }));
      return <div className="fila-grafica" key={grupo.nombre}>
        <div className="fila-titulo"><strong>{grupo.nombre}</strong><span>{grupo.pruebas} pruebas</span></div>
        {grupo.pruebas ? <><div className="barra-apilada" role="img" aria-label={`${grupo.nombre}, ${grupo.pruebas} pruebas: ${segmentos.map(s => `${s.nombre} puntos: ${s.n} (${porcentaje(s.n, grupo.pruebas)})`).join('; ')}`}>
          {segmentos.filter(s => s.n).map(s => <div key={s.nombre} className={s.clase} style={{ width: `${100 * s.n / grupo.pruebas}%` }} />)}
        </div><div className="cifras-grafica">{segmentos.map(s => <span key={s.nombre}>{s.nombre}: {s.n} ({porcentaje(s.n, grupo.pruebas)})</span>)}</div></> : <p className="suave">Sin pruebas elegibles.</p>}
      </div>;
    })}</div>
  </section>;
}

export function PreguntasGrafica({ preguntas, pruebas }) {
  return <section className="panel bloque">
    <h2>Respuestas por pregunta</h2>
    <p className="suave">Solo pruebas completas declaradas sin ayuda (n = {pruebas}). «No sé» se distingue de otras respuestas incorrectas. A1–A4 corresponden al ejercicio A; B1–B4, al B.</p>
    <Leyenda elementos={categorias} />
    {pruebas ? <div className="filas-grafica">{preguntas.map(p => <div className="fila-grafica fila-pregunta" key={p.key}>
      <strong>{p.key}</strong><div className="barra-apilada" role="img" aria-label={`${p.key}: ${categorias.map(c => `${c.nombre}: ${p[c.clave]} (${porcentaje(p[c.clave], pruebas)})`).join('; ')}`}>
        {categorias.filter(c => p[c.clave]).map(c => <div key={c.clave} className={c.clase} style={{ width: `${100 * p[c.clave] / pruebas}%` }} />)}
      </div><span>{p.aciertos}/{pruebas} aciertos ({porcentaje(p.aciertos, pruebas)})</span>
    </div>)}</div> : <p>No hay pruebas elegibles en esta selección.</p>}
  </section>;
}

export function MapaHabilidades({ grupos }) {
  return <section className="panel bloque">
    <h2>Habilidades por hábito de solicitud</h2>
    <p className="suave">Porcentaje de aciertos en las dos preguntas de cada habilidad (una del ejercicio A y otra del B). El denominador de cada columna es 2 × sus pruebas sin ayuda; «—» indica que no hay pruebas elegibles. Desliza la tabla horizontalmente en pantallas pequeñas.</p>
    <div className="tabla mapa" tabIndex={0} role="region" aria-label="Mapa de aciertos por habilidad y hábito de solicitud">
      <table><thead><tr><th scope="col">Habilidad</th>{grupos.map(g => <th scope="col" key={g.nombre}>{g.nombre}<br /><small>{g.pruebas} pruebas</small></th>)}</tr></thead>
        <tbody>{instrumento.abilities.map((habilidad, indice) => <tr key={habilidad}><th scope="row">{habilidad}</th>{grupos.map(g => {
          const d = 2 * g.pruebas;
          const n = g.habilidades[indice];
          return <td key={g.nombre} style={d ? { backgroundColor: `rgba(33, 102, 77, ${0.08 + 0.45 * n / d})` } : undefined}>
            <strong>{porcentaje(n, d)}</strong><br /><small>{d ? `${n}/${d} aciertos` : 'Sin datos'}</small>
          </td>;
        })}</tr>)}</tbody></table>
    </div>
  </section>;
}
