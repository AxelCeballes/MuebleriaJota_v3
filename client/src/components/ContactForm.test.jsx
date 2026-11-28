import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ContactForm from './ContactForm';

const completarFormulario = async (usuario) => {
  await usuario.type(screen.getByLabelText('Nombre'), 'Ana Pérez');
  await usuario.type(screen.getByLabelText('Email'), 'ana@example.com');
  await usuario.type(screen.getByLabelText('Asunto'), 'Consulta por un sillón');
  await usuario.type(
    screen.getByLabelText('Mensaje'),
    'Hola, quiero saber si el sillón está disponible.',
  );
};

describe('ContactForm', () => {
  it('envía el mensaje a la API y muestra la confirmación', async () => {
    const usuario = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok', data: { _id: '650000000000000000000001' } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactForm />);
    await completarFormulario(usuario);
    await usuario.click(screen.getByRole('button', { name: 'ENVIAR MENSAJE' }));

    expect(await screen.findByText(/Recibimos tu mensaje/)).toBeInTheDocument();

    const llamada = fetchMock.mock.calls.find(([url]) => url === '/api/mensajes');
    expect(llamada).toBeDefined();
    expect(llamada[1].method).toBe('POST');
    expect(JSON.parse(llamada[1].body)).toEqual({
      nombre: 'Ana Pérez',
      email: 'ana@example.com',
      asunto: 'Consulta por un sillón',
      mensaje: 'Hola, quiero saber si el sillón está disponible.',
    });
  });

  it('muestra el error de la API cuando el envío falla', async () => {
    const usuario = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ message: 'No se pudo enviar el mensaje.' }),
      }),
    );

    render(<ContactForm />);
    await completarFormulario(usuario);
    await usuario.click(screen.getByRole('button', { name: 'ENVIAR MENSAJE' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo enviar el mensaje.');
  });
});
