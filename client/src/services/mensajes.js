import { mensajeDeError, urlDeApi } from '../utils/api';

export async function enviarMensajeContacto({ nombre, email, asunto, mensaje }) {
  let respuesta;

  try {
    respuesta = await fetch(urlDeApi('/api/mensajes'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, email, asunto, mensaje }),
    });
  } catch {
    throw new Error('No pudimos conectar con el servidor. Intentá de nuevo.');
  }

  const { datos, mensaje: error } = await mensajeDeError(
    respuesta,
    'No se pudo enviar el mensaje. Intentá de nuevo.',
  );

  if (!respuesta.ok) throw new Error(error);

  return datos;
}
