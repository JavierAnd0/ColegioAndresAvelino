import { describe, it, expect, beforeAll, afterAll, afterEach } from '@jest/globals';
import request from 'supertest';
import app from '../../app.js';
import Activity from '../../models/activity.js';
import { setupDB, clearDB, closeDB } from '../setup.js';
import { createAdminUser } from '../helpers/auth.js';

process.env.JWT_SECRET = 'test-jwt-secret-for-testing-only';
process.env.NODE_ENV = 'test';

let seq = 0;
// externalUrl tiene índice único: cada actividad de prueba lleva la suya
const activity = (overrides = {}) => ({
  externalUrl: `https://example.com/actividad-${++seq}`,
  title: 'El zorro y las uvas',
  type: 'cuento',
  targetGrades: [1, 2],
  status: 'approved',
  isActive: true,
  weekOf: new Date(),
  ...overrides,
});

describe('Activities API - /api/activities', () => {
  beforeAll(async () => { await setupDB(); });
  afterEach(async () => { await clearDB(); });
  afterAll(async () => { await closeDB(); });

  describe('GET /api/activities/:id', () => {
    it('devuelve una actividad publicada', async () => {
      const act = await Activity.create(activity());
      const res = await request(app).get(`/api/activities/${act._id}`);
      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('El zorro y las uvas');
    });

    it.each([
      ['pendiente', { status: 'pending' }],
      ['rechazada', { status: 'rejected' }],
      ['desactivada', { isActive: false }],
    ])('responde 404 para una actividad %s', async (_, overrides) => {
      const act = await Activity.create(activity(overrides));
      const res = await request(app).get(`/api/activities/${act._id}`);
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/activities/admin', () => {
    it('lista las aprobadas, activas o no, para el admin', async () => {
      const { token } = await createAdminUser();
      await Activity.create(activity({ title: 'Activa' }));
      await Activity.create(activity({ title: 'Desactivada', isActive: false }));
      await Activity.create(activity({ title: 'Pendiente', status: 'pending' }));

      const res = await request(app).get('/api/activities/admin').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.data.map((a) => a.title).sort()).toEqual(['Activa', 'Desactivada']);
    });

    it('rechaza a quien no inició sesión', async () => {
      const res = await request(app).get('/api/activities/admin');
      expect(res.status).toBe(401);
    });
  });

  describe('PUT /api/activities/:id', () => {
    it('desactivar no borra los grados', async () => {
      const { token } = await createAdminUser();
      const act = await Activity.create(activity());
      const res = await request(app)
        .put(`/api/activities/${act._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ isActive: false });
      expect(res.status).toBe(200);
      expect(res.body.data.isActive).toBe(false);
      expect(res.body.data.targetGrades).toEqual([1, 2]);
    });

    it('editar cambia el título y los grados enviados', async () => {
      const { token } = await createAdminUser();
      const act = await Activity.create(activity());
      const res = await request(app)
        .put(`/api/activities/${act._id}`)
        .set('Authorization', `Bearer ${token}`)
        .field('title', 'El zorro y las uvas (corregido)')
        .field('type', 'lectura')
        .field('targetGrades[]', '3');
      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('El zorro y las uvas (corregido)');
      expect(res.body.data.type).toBe('lectura');
      expect(res.body.data.targetGrades).toEqual([3]);
    });
  });
});
