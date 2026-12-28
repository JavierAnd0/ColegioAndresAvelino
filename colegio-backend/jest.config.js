// Igual que Vercel: los tests corren en UTC sin importar la zona del equipo
process.env.TZ = 'UTC';

export default {
  testEnvironment: 'node',
  transform: {},
  testMatch: ['**/tests/**/*.test.js'],
  testTimeout: 30000,
  forceExit: true,
  detectOpenHandles: true,
};
