import jwt from 'jsonwebtoken';
import User from '../../models/user.js';

// Secret para tests (debe coincidir con lo que usa el middleware)
const TEST_JWT_SECRET = 'test-jwt-secret-for-testing-only';

// Dos usuarios creados en el mismo milisegundo tendrían el mismo correo
let contador = 0;

/**
 * Crear un usuario de prueba (admin, salvo que se indique otro rol) y devolver el token JWT
 * @param {Object} overrides - Campos para sobreescribir los defaults
 * @returns {{ user: Object, token: string }}
 */
export async function createTestUser(overrides = {}) {
  const userData = {
    name: 'Test User',
    email: `test-${Date.now()}-${++contador}@example.com`,
    password: 'password123',
    role: 'admin',
    isActive: true,
    ...overrides,
  };

  const user = await User.create(userData);
  const token = generateToken(user._id);

  return { user, token };
}

/**
 * Crear un usuario admin de prueba
 * @returns {{ user: Object, token: string }}
 */
export async function createAdminUser() {
  return createTestUser({
    name: 'Admin User',
    email: `admin-${Date.now()}-${++contador}@example.com`,
    role: 'admin',
  });
}

/**
 * Crear una cuenta con un rol que ya no existe ('author'), sin ningún permiso.
 * El modelo no deja crearla, pero en la base puede haber cuentas de antes del cambio de roles.
 * @returns {{ user: Object, token: string }}
 */
export async function createLegacyUser() {
  const { user, token } = await createTestUser({ name: 'Legacy User' });
  await User.collection.updateOne({ _id: user._id }, { $set: { role: 'author' } });
  return { user: await User.findById(user._id), token };
}

/**
 * Generar un token JWT para un ID de usuario
 * @param {string} userId
 * @returns {string}
 */
export function generateToken(userId) {
  return jwt.sign({ id: userId }, TEST_JWT_SECRET, { expiresIn: '1h' });
}

/**
 * Generar un token JWT expirado
 * @param {string} userId
 * @returns {string}
 */
export function generateExpiredToken(userId) {
  return jwt.sign({ id: userId }, TEST_JWT_SECRET, { expiresIn: '0s' });
}
