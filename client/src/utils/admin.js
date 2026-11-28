export const ESTADOS_PEDIDO = ['pendiente', 'confirmado', 'cancelado'];
export const EVENTO_MENSAJES_ACTUALIZADOS = 'mensajes-actualizados';

export const claseEstadoPedido = (estado) =>
  ({
    pendiente: 'admin-badge-warning',
    confirmado: 'admin-badge-success',
    cancelado: 'admin-badge-danger',
  })[estado] || 'admin-badge-muted';

export const etiquetaEstadoPedido = (estado) =>
  estado ? `${estado.charAt(0).toUpperCase()}${estado.slice(1)}` : 'Sin estado';

export const formatearFechaAdmin = (fecha) => {
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) return '—';
  return valor.toLocaleDateString('es-AR');
};

export const formatearFechaHoraAdmin = (fecha) => {
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) return '—';
  return valor.toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' });
};

export const idCorto = (id = '') => String(id).slice(-6).toUpperCase();
