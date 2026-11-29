const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../app');
const Message = require('../models/Message');
const { crearUsuarioConToken } = require('./helpers/auth');

const mensajeBase = {
  nombre: 'Ana Pérez',
  email: 'ana@example.com',
  asunto: 'Consulta por un sillón',
  mensaje: 'Hola, quiero saber si el sillón de roble está disponible.',
};

const enviarMensaje = (body = mensajeBase) => request(app).post('/api/mensajes').send(body);

const idInexistente = () => new mongoose.Types.ObjectId().toString();

const pedirConToken = (metodo, ruta, authorization) => {
  const peticion = request(app)[metodo](ruta);

  if (authorization) {
    peticion.set('Authorization', authorization);
  }

  return peticion;
};

describe('POST /api/mensajes — formulario público', () => {
  test('crea un mensaje válido sin autenticación y normaliza los datos', async () => {
    const respuesta = await enviarMensaje({
      nombre: '  Ana\u0000   Pérez  ',
      email: '  ANA@Example.COM ',
      asunto: '  Consulta   por un sillón ',
      mensaje: '  Hola,\r\nquiero saber si el sillón está disponible.  ',
    });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.data.nombre).toBe('Ana Pérez');
    expect(respuesta.body.data.email).toBe('ana@example.com');
    expect(respuesta.body.data.asunto).toBe('Consulta por un sillón');
    expect(respuesta.body.data.mensaje).toContain('Hola,\nquiero saber');
    expect(respuesta.body.data.leido).toBe(false);

    const guardado = await Message.findById(respuesta.body.data._id).lean();
    expect(guardado).not.toBeNull();
    expect(guardado.email).toBe('ana@example.com');
  });

  test('rechaza campos vacíos o incompletos con 400', async () => {
    const respuesta = await enviarMensaje({ nombre: '', email: '', asunto: '', mensaje: '' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.errors).toEqual(
      expect.arrayContaining([
        'El nombre debe tener al menos 2 caracteres.',
        'El email es obligatorio.',
        'El asunto debe tener al menos 3 caracteres.',
        'El mensaje debe tener al menos 10 caracteres.',
      ]),
    );
    expect(await Message.countDocuments()).toBe(0);
  });

  test('rechaza un email con formato inválido', async () => {
    const respuesta = await enviarMensaje({ ...mensajeBase, email: 'ana-sin-arroba' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.errors).toContain('El email no tiene un formato válido.');
    expect(await Message.countDocuments()).toBe(0);
  });

  test('no duplica un envío idéntico inmediato', async () => {
    const primera = await enviarMensaje();
    const segunda = await enviarMensaje();

    expect(primera.status).toBe(201);
    expect(segunda.status).toBe(200);
    expect(segunda.body.repetido).toBe(true);
    expect(await Message.countDocuments()).toBe(1);
  });
});

describe('rutas administrativas de mensajes', () => {
  test('un visitante no puede consultar, marcar ni eliminar mensajes', async () => {
    const mensaje = await Message.create(mensajeBase);

    const listado = await request(app).get('/api/mensajes');
    const contador = await request(app).get('/api/mensajes/sin-leer');
    const marcado = await request(app).patch(`/api/mensajes/${mensaje._id}/leido`);
    const eliminado = await request(app).delete(`/api/mensajes/${mensaje._id}`);

    expect(listado.status).toBe(401);
    expect(contador.status).toBe(401);
    expect(marcado.status).toBe(401);
    expect(eliminado.status).toBe(401);
    expect(await Message.countDocuments()).toBe(1);
  });

  test('un cliente autenticado sin rol admin recibe 403', async () => {
    const { authorization } = await crearUsuarioConToken({ rol: 'customer' });

    const respuesta = await pedirConToken('get', '/api/mensajes', authorization);

    expect(respuesta.status).toBe(403);
  });

  test('el administrador consulta todos los mensajes y el contador de no leídos', async () => {
    const { authorization } = await crearUsuarioConToken();
    await Message.create(mensajeBase);
    await Message.create({ ...mensajeBase, asunto: 'Otro asunto', leido: true });

    const listado = await pedirConToken('get', '/api/mensajes', authorization);
    const contador = await pedirConToken('get', '/api/mensajes/sin-leer', authorization);

    expect(listado.status).toBe(200);
    expect(listado.body).toHaveLength(2);
    expect(listado.body[0]).toHaveProperty('nombre');
    expect(listado.body[0]).toHaveProperty('email');
    expect(listado.body[0]).toHaveProperty('asunto');
    expect(listado.body[0]).toHaveProperty('mensaje');

    expect(contador.status).toBe(200);
    expect(contador.body.total).toBe(1);
  });

  test('marca un mensaje como leído y actualiza el contador', async () => {
    const { authorization } = await crearUsuarioConToken();
    const mensaje = await Message.create(mensajeBase);

    const respuesta = await pedirConToken(
      'patch',
      `/api/mensajes/${mensaje._id}/leido`,
      authorization,
    );

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.data.leido).toBe(true);

    const contador = await pedirConToken('get', '/api/mensajes/sin-leer', authorization);
    expect(contador.body.total).toBe(0);
  });

  test('devuelve 404 al marcar o eliminar un mensaje inexistente', async () => {
    const { authorization } = await crearUsuarioConToken();

    const marcado = await pedirConToken(
      'patch',
      `/api/mensajes/${idInexistente()}/leido`,
      authorization,
    );
    const eliminado = await pedirConToken(
      'delete',
      `/api/mensajes/${idInexistente()}`,
      authorization,
    );

    expect(marcado.status).toBe(404);
    expect(eliminado.status).toBe(404);
  });

  test('elimina un mensaje existente', async () => {
    const { authorization } = await crearUsuarioConToken();
    const mensaje = await Message.create(mensajeBase);

    const respuesta = await pedirConToken(
      'delete',
      `/api/mensajes/${mensaje._id}`,
      authorization,
    );

    expect(respuesta.status).toBe(200);
    expect(await Message.countDocuments()).toBe(0);
  });
});
