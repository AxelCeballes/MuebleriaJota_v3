import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import {
  EVENTO_MENSAJES_ACTUALIZADOS,
  formatearFechaHoraAdmin,
} from '../../utils/admin';
import {
  eliminarMensajeAdmin,
  marcarMensajeLeidoAdmin,
  obtenerMensajesAdmin,
} from '../../services/admin';

function AdminMensajes() {
  const { token } = useAuth();
  const [mensajes, setMensajes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [reintento, setReintento] = useState(0);
  const [abierto, setAbierto] = useState(null);
  const [accion, setAccion] = useState(null);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    const controlador = new AbortController();
    let activo = true;

    const cargarMensajes = async () => {
      setCargando(true);
      setError('');

      try {
        const datos = await obtenerMensajesAdmin(token, controlador.signal);
        if (activo) setMensajes(datos);
      } catch (err) {
        if (!activo || err.name === 'AbortError') return;
        setError(err.message || 'No se pudieron cargar los mensajes.');
      } finally {
        if (activo) setCargando(false);
      }
    };

    cargarMensajes();

    return () => {
      activo = false;
      controlador.abort();
    };
  }, [token, reintento]);

  const notificarCambio = () => {
    window.dispatchEvent(new Event(EVENTO_MENSAJES_ACTUALIZADOS));
  };

  const marcarLeido = async (mensaje) => {
    if (mensaje.leido || accion) return;

    setAccion(mensaje._id);
    setAviso(null);

    try {
      await marcarMensajeLeidoAdmin(token, mensaje._id);
      setMensajes((previos) =>
        previos.map((item) =>
          item._id === mensaje._id ? { ...item, leido: true } : item,
        ),
      );
      setAviso({ tipo: 'ok', texto: 'Mensaje marcado como leído.' });
      notificarCambio();
    } catch (err) {
      setAviso({
        tipo: 'error',
        texto: err.message || 'No se pudo marcar el mensaje como leído.',
      });
    } finally {
      setAccion(null);
    }
  };

  const abrirMensaje = (mensaje) => {
    const estaAbierto = abierto === mensaje._id;
    setAbierto(estaAbierto ? null : mensaje._id);

    if (!estaAbierto && !mensaje.leido) {
      marcarLeido(mensaje);
    }
  };

  const eliminarMensaje = async (mensaje) => {
    if (accion) return;

    const confirmado = window.confirm(
      `¿Eliminar el mensaje de "${mensaje.nombre}"? Esta acción no se puede deshacer.`,
    );

    if (!confirmado) return;

    setAccion(mensaje._id);
    setAviso(null);

    try {
      await eliminarMensajeAdmin(token, mensaje._id);
      setMensajes((previos) => previos.filter((item) => item._id !== mensaje._id));
      setAbierto((actual) => (actual === mensaje._id ? null : actual));
      setAviso({ tipo: 'ok', texto: 'Mensaje eliminado correctamente.' });
      notificarCambio();
    } catch (err) {
      setAviso({
        tipo: 'error',
        texto: err.message || 'No se pudo eliminar el mensaje.',
      });
    } finally {
      setAccion(null);
    }
  };

  return (
    <section className="admin-page">
      <header className="admin-section-heading">
        <p className="eyebrow">MENSAJES</p>
        <h1>Mensajes</h1>
        <p>Consultá las consultas recibidas desde el formulario de contacto.</p>
      </header>

      {aviso && (
        <p
          className={`form-message${aviso.tipo === 'error' ? ' form-message-error' : ''}`}
          role={aviso.tipo === 'error' ? 'alert' : 'status'}
        >
          {aviso.texto}
        </p>
      )}

      {cargando && <p className="admin-status" role="status">Cargando mensajes...</p>}

      {!cargando && error && (
        <div className="admin-status admin-status-error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="btn"
            onClick={() => setReintento((valor) => valor + 1)}
          >
            REINTENTAR
          </button>
        </div>
      )}

      {!cargando && !error && mensajes.length === 0 && (
        <p className="admin-empty">Todavía no hay mensajes recibidos.</p>
      )}

      {!cargando && !error && mensajes.length > 0 && (
        <div className="admin-message-list">
          {mensajes.map((mensaje) => {
            const estaAbierto = abierto === mensaje._id;
            const guardando = accion === mensaje._id;

            return (
              <article
                className={`admin-message-card${mensaje.leido ? '' : ' is-unread'}`}
                key={mensaje._id}
              >
                <div className="admin-message-main">
                  <span
                    className={`admin-badge ${
                      mensaje.leido ? 'admin-badge-muted' : 'admin-badge-warning'
                    }`}
                  >
                    {mensaje.leido ? 'Leído' : 'Nuevo'}
                  </span>

                  <div className="admin-message-sender">
                    <strong>{mensaje.nombre}</strong>
                    <small>{mensaje.email}</small>
                  </div>

                  <div className="admin-message-subject">
                    <strong>{mensaje.asunto}</strong>
                    <small>{formatearFechaHoraAdmin(mensaje.createdAt)}</small>
                  </div>

                  <div className="admin-message-actions">
                    {!mensaje.leido && (
                      <button
                        type="button"
                        className="admin-action"
                        disabled={guardando}
                        onClick={() => marcarLeido(mensaje)}
                      >
                        {guardando ? 'Guardando...' : 'Marcar leído'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="admin-detail-toggle"
                      aria-expanded={estaAbierto}
                      onClick={() => abrirMensaje(mensaje)}
                    >
                      {estaAbierto ? 'Ocultar' : 'Leer'}
                    </button>
                    <button
                      type="button"
                      className="admin-action admin-action-danger"
                      disabled={guardando}
                      onClick={() => eliminarMensaje(mensaje)}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>

                {estaAbierto && (
                  <div className="admin-message-detail">
                    <p>{mensaje.mensaje}</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default AdminMensajes;
