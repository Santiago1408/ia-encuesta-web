import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { instrumento } from './instrumento.js';
import { guardarEnJsonBin } from './jsonbin.js';
import { Encuesta } from './Encuesta.jsx';
import { Resultados } from './Resultados.jsx';
import './estilos.css';

const config = {
  accessKey: import.meta.env.VITE_JSONBIN_WRITE_KEY?.trim(),
  collectionId: import.meta.env.VITE_JSONBIN_COLLECTION_ID?.trim(),
};
const rutaActual = () => location.pathname.replace(/\/$/, '') === '/resultados' ? '/resultados' : '/encuesta';
if (location.pathname === '/') history.replaceState(null, '', '/encuesta');

function PanelResultados() {
  const [datos, cargarDatos] = useState(null);
  const [fuente, cambiarFuente] = useState('respuestasSimuladas');
  const [error, mostrarError] = useState('');

  async function importar(evento) {
    const archivo = evento.target.files?.[0];
    evento.target.value = '';
    if (!archivo) return;
    mostrarError('');
    try {
      const nuevo = JSON.parse(await archivo.text());
      const listas = [nuevo?.respuestasSimuladas, nuevo?.respuestasFormulario];
      if (nuevo?.version !== 1 || !listas.every(lista => Array.isArray(lista) && lista.every(fila =>
        fila && Number.isFinite(Date.parse(fila.marcaTemporal)) && Array.isArray(fila.puntos) && fila.puntos.length === 8
      ))) throw new Error('El archivo debe ser un informe exportado de esta encuesta.');
      cargarDatos(nuevo);
      cambiarFuente(nuevo.respuestasFormulario.length ? 'respuestasFormulario' : 'respuestasSimuladas');
    } catch (problema) {
      mostrarError(problema instanceof SyntaxError ? 'El archivo no es un JSON válido.' : problema.message);
    }
  }

  return <>
    <div className="archivo panel">
      <div><strong>Informe de la encuesta</strong><p className="suave">Abre el archivo exportado de JSONBin o el informe de ejemplo incluido en el proyecto.</p></div>
      <label className="archivo-selector">Abrir informe <input type="file" accept=".json,application/json" onChange={importar} /></label>
    </div>
    {error && <p className="error" role="alert">{error}</p>}
    {datos && <Resultados datos={datos} fuente={fuente} cambiarFuente={cambiarFuente} />}
  </>;
}

function App() {
  const [ruta, verRuta] = useState(rutaActual);
  const [guardando, cambiarGuardado] = useState(false);
  const esResultados = ruta === '/resultados';
  useEffect(() => {
    const volver = () => verRuta(rutaActual());
    window.addEventListener('popstate', volver);
    return () => window.removeEventListener('popstate', volver);
  }, []);

  function seguirEnlace(evento, destino) {
    if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
    evento.preventDefault();
    if (destino !== ruta) history.pushState(null, '', destino);
    verRuta(destino);
    window.scrollTo(0, 0);
  }

  async function guardar(idEnvio, respuesta) {
    cambiarGuardado(true);
    try {
      await guardarEnJsonBin(config, idEnvio, respuesta);
    } finally {
      cambiarGuardado(false);
    }
  }

  return <>
    <a className="saltar" href="#contenido">Ir al contenido</a>
    <header className="barra-superior"><div className="interior">
      <strong>Estudio sobre IA · UMSS</strong>
      <nav aria-label="Navegación principal">
        <a href="/encuesta" aria-current={!esResultados ? 'page' : undefined} onClick={e => seguirEnlace(e, '/encuesta')}>Encuesta</a>
        <a href="/resultados" aria-current={esResultados ? 'page' : undefined} onClick={e => seguirEnlace(e, '/resultados')}>Resultados</a>
      </nav>
    </div></header>
    <main id="contenido" className="interior principal">
      <header className="portada">
        <p className="etiqueta">Trabajo de campo · UMSS</p>
        <h1>{esResultados ? 'Resultados de la encuesta' : instrumento.title}</h1>
        <p>{esResultados ? 'Razonamiento autónomo y hábitos de uso de IA' : 'Encuesta anónima · 8 a 12 minutos'}</p>
      </header>
      {esResultados ? <PanelResultados /> : <Encuesta guardando={guardando} guardar={guardar} />}
    </main>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
