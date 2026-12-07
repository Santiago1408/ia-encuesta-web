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
  const [cargando, cambiarCargando] = useState(true);
  const [error, mostrarError] = useState('');

  async function actualizar() {
    cambiarCargando(true);
    mostrarError('');
    try {
      const respuesta = await fetch('/api/resultados', { cache: 'no-store' });
      const nuevo = await respuesta.json();
      if (!respuesta.ok) throw new Error(nuevo.error || 'No se pudieron cargar los resultados.');
      if (nuevo.version !== 1 || !Array.isArray(nuevo.respuestasFormulario) || !Array.isArray(nuevo.respuestasSimuladas)) {
        throw new Error('El informe recibido no es válido.');
      }
      cargarDatos(nuevo);
    } catch (problema) {
      mostrarError(problema.message);
    } finally {
      cambiarCargando(false);
    }
  }

  useEffect(() => { actualizar(); }, []);

  return <>
    <div className="archivo panel">
      <div><strong>Resultados</strong><p className="suave">Selecciona el origen de los datos para ver su análisis.</p></div>
      <button type="button" onClick={actualizar} disabled={cargando}>Actualizar</button>
    </div>
    {error && <p className="error" role="alert">{error}</p>}
    {cargando && !datos && <p role="status">Cargando respuestas...</p>}
    {datos && <Resultados datos={datos} />}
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
