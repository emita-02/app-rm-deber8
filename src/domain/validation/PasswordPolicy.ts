const hasLetter = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/;
const hasNumber = /\d/;

export function assertValidPassword(password: string): void {
  if (password.length < 6 || !hasLetter.test(password) || !hasNumber.test(password)) {
    throw new Error('La contraseña debe tener al menos 6 caracteres, una letra y un número.');
  }
}
