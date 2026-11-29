const Message = require('../models/Message');

const PATRON_OBJECT_ID = /^[a-f\d]{24}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VENTANA_DUPLICADO_MS = 2 * 60 * 1000;

const asyncHandler = (handler) => (request, response, next) =>
  Promise.resolve(handler(request, response, next)).catch(next);

// Quita caracteres de control y normaliza los saltos de línea. React escapa el
// contenido al mostrarlo, así que el texto se guarda tal cual lo escribió el cliente.
const limpiarTexto = (valor) => {
  if (typeof valor !== 'string') return '';

  return valor
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
};

const limpiarLinea = (valor) => limpiarTexto(valor).replace(/\s+/g, ' ');

const serializarMensaje = (mensaje) => ({
  _id: mensaje._id.toString(),
  nombre: mensaje.nombre,
  email: mensaje.email,
  asunto: mensaje.asunto,
  mensaje: mensaje.mensaje,
  leido: Boolean(mensaje.leido),
  createdAt: mensaje.createdAt,
  updatedAt: mensaje.updatedAt,
});

const validarMensaje = (body) => {
  const nombre = limpiarLinea(body?.nombre);
  const email = limpiarLinea(body?.email).toLowerCase();
  const asunto = limpiarLinea(body?.asunto);
  const mensaje = limpiarTexto(body?.mensaje);
  const errores = [];

  if (nombre.length < 2) {
    errores.push('El nombre debe tener al menos 2 caracteres.');
  } else if (nombre.length > 80) {
    errores.push('El nombre no puede superar los 80 caracteres.');
  }

  if (!email) {
    errores.push('El email es obligatorio.');
  } else if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    errores.push('El email no tiene un formato válido.');
  }

  if (asunto.length < 3) {
    errores.push('El asunto debe tener al menos 3 caracteres.');
  } else if (asunto.length > 120) {
    errores.push('El asunto no puede superar los 120 caracteres.');
  }

  if (mensaje.length < 10) {
    errores.push('El mensaje debe tener al menos 10 caracteres.');
  } else if (mensaje.length > 2000) {
    errores.push('El mensaje no puede superar los 2000 caracteres.');
  }

  return {
    errores,
    datos: { nombre, email, asunto, mensaje },
  };
};

const crearMensaje = asyncHandler(async (request, response) => {
  const { errores, datos } = validarMensaje(request.body);

  if (errores.length > 0) {
    return response.status(400).json({
      status: 'error',
      message: 'Los datos del mensaje no son válidos.',
      errors: errores,
    });
  }

  // Evita duplicados por doble clic o reenvío inmediato del mismo formulario.
  const duplicado = await Message.findOne({
    email: datos.email,
    asunto: datos.asunto,
    mensaje: datos.mensaje,
    createdAt: { $gte: new Date(Date.now() - VENTANA_DUPLICADO_MS) },
  }).lean();

  if (duplicado) {
    return response.status(200).json({
      status: 'ok',
      message: 'Tu mensaje ya había sido recibido.',
      repetido: true,
    });
  }

  const mensaje = await Message.create(datos);

  return response.status(201).json({
    status: 'ok',
    message: 'Mensaje enviado correctamente.',
    data: serializarMensaje(mensaje),
  });
});

const obtenerMensajesAdmin = asyncHandler(async (request, response) => {
  const mensajes = await Message.find().sort({ createdAt: -1, _id: -1 }).lean();

  return response.status(200).json(mensajes.map(serializarMensaje));
});

const contarMensajesSinLeer = asyncHandler(async (request, response) => {
  const total = await Message.countDocuments({ leido: false });

  return response.status(200).json({ total });
});

const marcarMensajeLeido = asyncHandler(async (request, response) => {
  const { id } = request.params;

  if (!PATRON_OBJECT_ID.test(id)) {
    return response.status(400).json({
      status: 'error',
      message: 'El identificador del mensaje no es válido.',
    });
  }

  const mensaje = await Message.findByIdAndUpdate(
    id,
    { leido: true },
    { returnDocument: 'after' },
  );

  if (!mensaje) {
    return response.status(404).json({
      status: 'error',
      message: 'El mensaje no existe.',
    });
  }

  return response.status(200).json({
    status: 'ok',
    message: 'Mensaje marcado como leído.',
    data: serializarMensaje(mensaje),
  });
});

const eliminarMensaje = asyncHandler(async (request, response) => {
  const { id } = request.params;

  if (!PATRON_OBJECT_ID.test(id)) {
    return response.status(400).json({
      status: 'error',
      message: 'El identificador del mensaje no es válido.',
    });
  }

  const mensaje = await Message.findByIdAndDelete(id);

  if (!mensaje) {
    return response.status(404).json({
      status: 'error',
      message: 'El mensaje no existe.',
    });
  }

  return response.status(200).json({
    status: 'ok',
    message: 'Mensaje eliminado correctamente.',
  });
});

module.exports = {
  crearMensaje,
  obtenerMensajesAdmin,
  contarMensajesSinLeer,
  marcarMensajeLeido,
  eliminarMensaje,
};
