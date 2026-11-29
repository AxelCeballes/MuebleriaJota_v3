import { headersConToken, mensajeDeError, urlDeApi } from '../utils/api';

const pedirListado = async (ruta, { token = null, signal } = {}) => {
  const respuesta = await fetch(urlDeApi(ruta), {
    headers: headersConToken(token),
    signal,
  });
  const { datos, mensaje } = await mensajeDeError(
    respuesta,
    'No se pudo cargar la información del panel.',
  );

  if (!respuesta.ok) throw new Error(mensaje);
  if (!Array.isArray(datos)) throw new Error('La respuesta del servidor no es válida.');

  return datos;
};

export const obtenerProductosAdmin = (signal) =>
  pedirListado('/api/productos', { signal });

export const obtenerPedidosAdmin = (token, signal) =>
  pedirListado('/api/pedidos', { token, signal });

export const actualizarEstadoPedido = async (token, id, estado) => {
  const respuesta = await fetch(urlDeApi(`/api/pedidos/${id}/estado`), {
    method: 'PATCH',
    headers: headersConToken(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ estado }),
  });
  const { datos, mensaje } = await mensajeDeError(
    respuesta,
    'No se pudo actualizar el estado del pedido.',
  );

  if (!respuesta.ok) throw new Error(mensaje);

  return datos?.data;
};

export const obtenerClientesAdmin = (token, signal) =>
  pedirListado('/api/auth/clientes', { token, signal });

export const obtenerMensajesAdmin = (token, signal) =>
  pedirListado('/api/mensajes', { token, signal });

export const obtenerMensajesSinLeerAdmin = async (token, signal) => {
  const respuesta = await fetch(urlDeApi('/api/mensajes/sin-leer'), {
    headers: headersConToken(token),
    signal,
  });
  const { datos, mensaje } = await mensajeDeError(
    respuesta,
    'No se pudo cargar el contador de mensajes.',
  );

  if (!respuesta.ok) throw new Error(mensaje);

  return Number(datos?.total) || 0;
};

export const marcarMensajeLeidoAdmin = async (token, id) => {
  const respuesta = await fetch(urlDeApi(`/api/mensajes/${id}/leido`), {
    method: 'PATCH',
    headers: headersConToken(token),
  });
  const { datos, mensaje } = await mensajeDeError(
    respuesta,
    'No se pudo marcar el mensaje como leído.',
  );

  if (!respuesta.ok) throw new Error(mensaje);

  return datos?.data;
};

export const eliminarMensajeAdmin = async (token, id) => {
  const respuesta = await fetch(urlDeApi(`/api/mensajes/${id}`), {
    method: 'DELETE',
    headers: headersConToken(token),
  });
  const { mensaje } = await mensajeDeError(
    respuesta,
    'No se pudo eliminar el mensaje.',
  );

  if (!respuesta.ok) throw new Error(mensaje);
};
