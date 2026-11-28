import { useState } from 'react';
import { enviarMensajeContacto } from '../services/mensajes';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formularioInicial = {
  nombre: '',
  email: '',
  asunto: '',
  mensaje: '',
};

function ContactForm() {
  const [formData, setFormData] = useState(formularioInicial);
  const [mensajeExito, setMensajeExito] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (enviando) return;

    const nombre = formData.nombre.trim();
    const email = formData.email.trim();
    const asunto = formData.asunto.trim();
    const mensaje = formData.mensaje.trim();

    setMensajeExito('');
    setError('');

    if (!nombre || !email || !asunto || !mensaje) {
      setError('Completá todos los campos del formulario.');
      return;
    }

    if (nombre.length < 2) {
      setError('El nombre debe tener al menos 2 caracteres.');
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      setError('Ingresá un correo electrónico válido.');
      return;
    }

    if (asunto.length < 3) {
      setError('El asunto debe tener al menos 3 caracteres.');
      return;
    }

    if (mensaje.length < 10) {
      setError('El mensaje debe tener al menos 10 caracteres.');
      return;
    }

    setEnviando(true);

    try {
      await enviarMensajeContacto({ nombre, email, asunto, mensaje });
      setMensajeExito('¡Gracias! Recibimos tu mensaje. Te contactaremos pronto.');
      setFormData(formularioInicial);
    } catch (err) {
      setError(err.message || 'No se pudo enviar el mensaje. Intentá de nuevo.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="contact-section">
      <form id="contact-form" className="contact-form" onSubmit={handleSubmit}>
        <label htmlFor="name">Nombre</label>
        <input
          id="name"
          name="nombre"
          type="text"
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
          value={formData.nombre}
          onChange={handleChange}
        />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
        />

        <label htmlFor="asunto">Asunto</label>
        <input
          id="asunto"
          name="asunto"
          type="text"
          required
          minLength={3}
          maxLength={120}
          value={formData.asunto}
          onChange={handleChange}
        />

        <label htmlFor="message">Mensaje</label>
        <textarea
          id="message"
          name="mensaje"
          rows={6}
          required
          minLength={10}
          maxLength={2000}
          value={formData.mensaje}
          onChange={handleChange}
        />

        <button className="btn" type="submit" disabled={enviando}>
          {enviando ? 'ENVIANDO...' : 'ENVIAR MENSAJE'}
        </button>

        {mensajeExito && (
          <p id="form-message" className="form-message" role="status" aria-live="polite">
            {mensajeExito}
          </p>
        )}

        {error && (
          <p className="form-message form-message-error" role="alert">
            {error}
          </p>
        )}
      </form>

      <aside className="contact-info">
        <h2>Casa Taller</h2>
        <p>
          Av. San Juan 2847<br />
          San Cristóbal, CABA
        </p>
        <p>
          Lunes a viernes: 10:00–19:00<br />
          Sábados: 10:00–14:00
        </p>
        <p>info@hermanosjota.com.ar</p>
      </aside>
    </section>
  );
}

export default ContactForm;
