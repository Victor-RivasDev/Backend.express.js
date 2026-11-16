// validation.js

// Validación de correo electrónico mediante Regex
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validación de nombre (mínimo 3 caracteres)
function isValidName(name) {
  return typeof name === "string" && name.length >= 3;
}

// Función principal de validación para CREAR
function validateUser(user, users) {
  const errors = [];

  if (!user.name || !isValidName(user.name)) {
    errors.push("El nombre debe tener al menos tres caracteres.");
  }

  if (!user.email || !isValidEmail(user.email)) {
    errors.push("El correo electrónico no es válido.");
  }

  // Validar si el correo ya existe
  const emailExists = users.some((u) => u.email === user.email);
  if (emailExists) {
    errors.push("El correo electrónico ya se encuentra registrado.");
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
}

module.exports = {
  validateUser,
  isValidName,
  isValidEmail,
};
