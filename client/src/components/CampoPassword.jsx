import { useState } from 'react';

function IconoOjo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 5c-5.5 0-9.6 4.1-11 7 1.4 2.9 5.5 7 11 7s9.6-4.1 11-7c-1.4-2.9-5.5-7-11-7zm0 12a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
    </svg>
  );
}

function IconoOjoCerrado() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M2.7 3.3 1.3 4.7l3 3C3 9.1 2 10.5 1.4 12c1.4 2.9 5.5 7 11 7 1.9 0 3.6-.5 5.1-1.3l2.8 2.8 1.4-1.4-19-19zM12 17c-3.9 0-7.1-2.6-8.6-5 .6-1 1.5-2 2.5-2.7l1.7 1.7A5 5 0 0 0 12 17c.4 0 .8 0 1.2-.1l1.7 1.7c-.9.2-1.9.4-2.9.4zm0-10c3.9 0 7.1 2.6 8.6 5-.5.9-1.3 1.8-2.2 2.5l-1.5-1.5c.4-.6.6-1.3.6-2 0-2.2-1.8-4-4-4-.7 0-1.4.2-2 .6L9.6 6.2C10.4 6.1 11.2 6 12 6z" />
    </svg>
  );
}

function CampoPassword({
  id,
  name,
  label,
  value,
  onChange,
  autoComplete,
  minLength,
  required,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <label htmlFor={id}>{label}</label>
      <div className="password-field">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          minLength={minLength}
          value={value}
          onChange={onChange}
          required={required}
        />
        <button
          type="button"
          className="password-toggle"
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={visible}
          onClick={() => setVisible((previo) => !previo)}
        >
          {visible ? <IconoOjoCerrado /> : <IconoOjo />}
        </button>
      </div>
    </>
  );
}

export default CampoPassword;
