const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const messageSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio.'],
      trim: true,
      minlength: [2, 'El nombre debe tener al menos 2 caracteres.'],
      maxlength: [80, 'El nombre no puede superar los 80 caracteres.'],
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio.'],
      trim: true,
      lowercase: true,
      maxlength: [254, 'El email no puede superar los 254 caracteres.'],
      match: [EMAIL_REGEX, 'El email no tiene un formato válido.'],
    },
    asunto: {
      type: String,
      required: [true, 'El asunto es obligatorio.'],
      trim: true,
      minlength: [3, 'El asunto debe tener al menos 3 caracteres.'],
      maxlength: [120, 'El asunto no puede superar los 120 caracteres.'],
    },
    mensaje: {
      type: String,
      required: [true, 'El mensaje es obligatorio.'],
      trim: true,
      minlength: [10, 'El mensaje debe tener al menos 10 caracteres.'],
      maxlength: [2000, 'El mensaje no puede superar los 2000 caracteres.'],
    },
    leido: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

messageSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
