import { describe, it, expect, beforeAll, afterAll, afterEach } from '@jest/globals';
import request from 'supertest';
import app from '../../app.js';
import Event from '../../models/event.js';
import User from '../../models/user.js';
import { setupDB, clearDB, closeDB } from '../setup.js';
import { createAdminUser, createTestUser, createEditorUser, generateExpiredToken } from '../helpers/auth.js';
import { validEvent, privateEvent, pastEvent } from '../helpers/fixtures.js';

process.env.JWT_SECRET = 'test-jwt-secret-for-testing-only';
process.env.NODE_ENV = 'test';

describe('Events API - /api/events', () => {
  beforeAll(async () => {
    await setupDB();
  });

  afterEach(async () => {
    await clearDB();
  });

  afterAll(async () => {
    await closeDB();
  });

  // ==========================================
  // GET /api/events - Listar eventos
  // ==========================================
  describe('GET /api/events', () => {
    it('debería obtener todos los eventos', async () => {
      const { user } = await createAdminUser();
      await Event.create(validEvent(user._id, { title: 'Evento 1' }));
      await Event.create(validEvent(user._id, { title: 'Evento 2' }));

      const res = await request(app).get('/api/events');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBe(2);
    });

    it('debería filtrar por categoría', async () => {
      const { user } = await createAdminUser();
      await Event.create(validEvent(user._id, { category: 'academico' }));
      await Event.create(validEvent(user._id, { title: 'Evento 2', category: 'deportivo' }));

      const res = await request(app).get('/api/events?category=academico');

      expect(res.status).toBe(200);
      expect(res.body.data.every(e => e.category === 'academico')).toBe(true);
    });

    it('debería filtrar por isPublic', async () => {
      const { user } = await createAdminUser();
      await Event.create(validEvent(user._id, { isPublic: true }));
      await Event.create(privateEvent(user._id));

      const res = await request(app).get('/api/events?isPublic=true');

      expect(res.status).toBe(200);
      expect(res.body.data.every(e => e.isPublic === true)).toBe(true);
    });

    it('debería filtrar por rango de fechas', async () => {
      const { user } = await createAdminUser();
      for (const day of ['05', '15', '25']) {
        await Event.create(validEvent(user._id, {
          title: `Día ${day}`,
          startDate: `2026-05-${day}T13:00:00.000Z`,
          endDate: `2026-05-${day}T15:00:00.000Z`,
        }));
      }

      const desde = await request(app).get('/api/events?startDate=2026-05-10T00:00:00.000Z');
      const rango = await request(app)
        .get('/api/events?startDate=2026-05-10T00:00:00.000Z&endDate=2026-05-20T00:00:00.000Z');

      expect(desde.status).toBe(200);
      expect(desde.body.data.map(e => e.title)).toEqual(['Día 15', 'Día 25']);
      expect(rango.status).toBe(200);
      expect(rango.body.data.map(e => e.title)).toEqual(['Día 15']);
    });
  });

  // ==========================================
  // GET /api/events/upcoming - Eventos próximos
  // ==========================================
  describe('GET /api/events/upcoming', () => {
    it('debería obtener eventos próximos (30 días)', async () => {
      const { user } = await createAdminUser();
      // Evento en 7 días (dentro del rango)
      await Event.create(validEvent(user._id, { title: 'Evento próximo' }));
      // Evento pasado
      await Event.create(pastEvent(user._id));

      const res = await request(app).get('/api/events/upcoming');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBeGreaterThanOrEqual(1);
    });

    it('debería usar fallback a eventos recientes si no hay próximos', async () => {
      const { user } = await createAdminUser();
      // Solo eventos pasados
      await Event.create(pastEvent(user._id, { title: 'Pasado 1' }));
      await Event.create(pastEvent(user._id, { title: 'Pasado 2' }));

      const res = await request(app).get('/api/events/upcoming');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      // El fallback debería devolver los eventos más recientes
      expect(res.body.count).toBeGreaterThanOrEqual(1);
    });

    it('debería excluir eventos privados', async () => {
      const { user } = await createAdminUser();
      await Event.create(validEvent(user._id, { title: 'Público' }));
      await Event.create(privateEvent(user._id, {
        title: 'Privado',
        startDate: new Date(Date.now() + 86400000),
        endDate: new Date(Date.now() + 86400000 + 7200000),
      }));

      const res = await request(app).get('/api/events/upcoming');

      expect(res.status).toBe(200);
      // Solo debería devolver el público
      expect(res.body.data.every(e => e.isPublic === true)).toBe(true);
    });

    it('debería devolver array vacío si no hay eventos', async () => {
      const res = await request(app).get('/api/events/upcoming');

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(0);
      expect(res.body.data).toEqual([]);
    });
  });

  // ==========================================
  // GET /api/events/:id - Obtener por ID
  // ==========================================
  describe('GET /api/events/:id', () => {
    it('debería obtener un evento por ID', async () => {
      const { user } = await createAdminUser();
      const event = await Event.create(validEvent(user._id));

      const res = await request(app).get(`/api/events/${event._id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data._id).toBe(event._id.toString());
    });

    it('debería devolver 404 para evento inexistente', async () => {
      const res = await request(app).get('/api/events/507f1f77bcf86cd799439011');

      expect(res.status).toBe(404);
    });

    it('debería devolver 400 para ID inválido', async () => {
      const res = await request(app).get('/api/events/id-invalido');

      expect(res.status).toBe(400);
    });
  });

  // ==========================================
  // Eventos privados: solo para administradores con la sesión vigente
  // ==========================================
  describe('Eventos privados', () => {
    const crearAmbos = async (userId) => {
      await Event.create(validEvent(userId, { title: 'Público' }));
      return Event.create(privateEvent(userId, { title: 'Privado' }));
    };

    const pedir = (url, token) => {
      const req = request(app).get(url);
      return token ? req.set('Authorization', `Bearer ${token}`) : req;
    };

    const titulos = (res) => res.body.data.map(e => e.title).sort();

    // Nadie de esta lista debe ver los privados
    const sinAcceso = {
      'un visitante sin sesión': async () => null,
      'un token inválido': async () => 'token-invalido',
      'un token vencido': async (user) => generateExpiredToken(user._id),
      'una cuenta desactivada': async (user, token) => {
        await User.updateOne({ _id: user._id }, { isActive: false });
        return token;
      },
      'un token anterior al cambio de contraseña': async (user, token) => {
        await User.updateOne({ _id: user._id }, { passwordChangedAt: new Date(Date.now() + 60000) });
        return token;
      },
    };

    it.each(Object.keys(sinAcceso))('no debería mostrarlos a %s', async (caso) => {
      const { user, token } = await createAdminUser();
      const privado = await crearAmbos(user._id);
      const credencial = await sinAcceso[caso](user, token);

      const lista = await pedir('/api/events', credencial);
      const filtrada = await pedir('/api/events?isPublic=false', credencial);
      const detalle = await pedir(`/api/events/${privado._id}`, credencial);

      expect(lista.status).toBe(200);
      expect(titulos(lista)).toEqual(['Público']);
      expect(filtrada.status).toBe(200);
      expect(titulos(filtrada)).not.toContain('Privado');
      expect(detalle.status).toBe(404);
      expect(detalle.body.message).toBe('Evento no encontrado');
      expect(detalle.body.data).toBeUndefined();
    });

    it.each(['admin', 'superadmin'])('debería mostrarlos a un %s', async (role) => {
      const { user, token } = await createTestUser({ role });
      const privado = await crearAmbos(user._id);

      const lista = await pedir('/api/events', token);
      const filtrada = await pedir('/api/events?isPublic=false', token);
      const detalle = await pedir(`/api/events/${privado._id}`, token);

      expect(titulos(lista)).toEqual(['Privado', 'Público']);
      expect(titulos(filtrada)).toEqual(['Privado']);
      expect(detalle.status).toBe(200);
      expect(detalle.body.data.title).toBe('Privado');
    });
  });

  // ==========================================
  // POST /api/events - Crear evento
  // ==========================================
  describe('POST /api/events', () => {
    it('debería crear un evento (admin)', async () => {
      const { token } = await createAdminUser();

      const startDate = new Date(Date.now() + 86400000);
      const endDate = new Date(Date.now() + 86400000 + 7200000);

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Nuevo evento test',
          description: 'Descripción del evento de prueba.',
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          location: 'Salón principal',
          category: 'academico',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Nuevo evento test');
    });

    it('debería crear un evento (editor)', async () => {
      const { token } = await createEditorUser();

      const startDate = new Date(Date.now() + 86400000);
      const endDate = new Date(Date.now() + 86400000 + 7200000);

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Evento de editor',
          description: 'Creado por un editor.',
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          category: 'cultural',
        });

      expect(res.status).toBe(201);
    });

    it('debería rechazar sin autenticación', async () => {
      const res = await request(app)
        .post('/api/events')
        .send({
          title: 'Sin auth',
          description: 'Sin auth',
          startDate: new Date(),
          endDate: new Date(),
        });

      expect(res.status).toBe(401);
    });

    it('debería rechazar para rol author', async () => {
      const { token } = await createTestUser({ role: 'author' });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Evento sin permiso',
          description: 'No debería poder crear.',
          startDate: new Date(),
          endDate: new Date(),
        });

      expect(res.status).toBe(403);
    });

    it('debería rechazar sin campos requeridos', async () => {
      const { token } = await createAdminUser();

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Solo título' });

      expect(res.status).toBe(400);
    });
  });

  // ==========================================
  // PUT /api/events/:id - Actualizar evento
  // ==========================================
  describe('PUT /api/events/:id', () => {
    it('debería actualizar un evento propio', async () => {
      const { user, token } = await createAdminUser();
      const event = await Event.create(validEvent(user._id));

      const res = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Evento actualizado' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Evento actualizado');
    });

    it('debería permitir al admin editar evento de otro usuario', async () => {
      const { user: editor } = await createEditorUser();
      const { token: adminToken } = await createAdminUser();
      const event = await Event.create(validEvent(editor._id));

      const res = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Editado por admin' });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Editado por admin');
    });

    it('debería rechazar edición por usuario sin permisos', async () => {
      const { user: admin } = await createAdminUser();
      const { token: authorToken } = await createTestUser({ role: 'author' });
      const event = await Event.create(validEvent(admin._id));

      const res = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${authorToken}`)
        .send({ title: 'Sin permisos' });

      // Author no puede editar eventos (no está en authorize('admin', 'editor'))
      expect(res.status).toBe(403);
    });

    it('debería devolver 404 para evento inexistente', async () => {
      const { token } = await createAdminUser();

      const res = await request(app)
        .put('/api/events/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'No existe' });

      expect(res.status).toBe(404);
    });

    describe('fechas', () => {
      const startDate = '2026-05-15T13:00:00.000Z';
      const endDate = '2026-05-15T15:00:00.000Z';

      async function putEvent(body) {
        const { user, token } = await createAdminUser();
        const event = await Event.create(validEvent(user._id, { startDate, endDate }));
        const res = await request(app)
          .put(`/api/events/${event._id}`)
          .set('Authorization', `Bearer ${token}`)
          .send(body);
        return { res, saved: await Event.findById(event._id) };
      }

      it('debería aceptar el formulario completo, con inicio y fin', async () => {
        const { res, saved } = await putEvent({
          title: 'Nuevo título',
          startDate: '2026-06-01T13:00:00.000Z',
          endDate: '2026-06-01T14:00:00.000Z',
        });

        expect(res.status).toBe(200);
        expect(res.body.data.title).toBe('Nuevo título');
        expect(saved.startDate.toISOString()).toBe('2026-06-01T13:00:00.000Z');
        expect(saved.endDate.toISOString()).toBe('2026-06-01T14:00:00.000Z');
      });

      it('no debería borrar los campos que no se envían', async () => {
        const { res, saved } = await putEvent({ title: 'Solo título' });

        expect(res.status).toBe(200);
        expect(saved.description).toBeTruthy();
        expect(saved.startDate.toISOString()).toBe(startDate);
      });

      it.each([
        ['un fin anterior al inicio guardado', { endDate: '2026-05-14T15:00:00.000Z' }],
        ['un inicio posterior al fin guardado', { startDate: '2026-05-16T13:00:00.000Z' }],
      ])('debería rechazar %s', async (_, body) => {
        const { res, saved } = await putEvent(body);

        expect(res.status).toBe(400);
        expect(res.body.errors).toEqual(['La fecha de fin debe ser posterior a la fecha de inicio']);
        expect(saved.startDate.toISOString()).toBe(startDate);
        expect(saved.endDate.toISOString()).toBe(endDate);
      });
    });
  });

  // ==========================================
  // DELETE /api/events/:id - Eliminar evento
  // ==========================================
  describe('DELETE /api/events/:id', () => {
    it('debería eliminar un evento propio', async () => {
      const { user, token } = await createAdminUser();
      const event = await Event.create(validEvent(user._id));

      const res = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const deleted = await Event.findById(event._id);
      expect(deleted).toBeNull();
    });

    it('debería rechazar eliminación sin permisos', async () => {
      const { user: admin } = await createAdminUser();
      const { token: authorToken } = await createTestUser({ role: 'author' });
      const event = await Event.create(validEvent(admin._id));

      const res = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${authorToken}`);

      expect(res.status).toBe(403);
    });
  });

  // ==========================================
  // GET /api/events/category/:category
  // ==========================================
  describe('GET /api/events/category/:category', () => {
    it('debería obtener eventos por categoría', async () => {
      const { user } = await createAdminUser();
      await Event.create(validEvent(user._id, { category: 'deportivo', title: 'Deporte' }));
      await Event.create(validEvent(user._id, { category: 'cultural', title: 'Cultura' }));

      const res = await request(app).get('/api/events/category/deportivo');

      expect(res.status).toBe(200);
      expect(res.body.data.every(e => e.category === 'deportivo')).toBe(true);
    });

    it('debería excluir eventos privados', async () => {
      const { user } = await createAdminUser();
      await Event.create(validEvent(user._id, { title: 'Público', category: 'deportivo' }));
      await Event.create(privateEvent(user._id, { title: 'Privado', category: 'deportivo' }));

      const res = await request(app).get('/api/events/category/deportivo');

      expect(res.status).toBe(200);
      expect(res.body.data.map(e => e.title)).toEqual(['Público']);
    });

    it('debería rechazar categoría inválida', async () => {
      const res = await request(app).get('/api/events/category/invalida');

      expect(res.status).toBe(400);
    });
  });

  // ==========================================
  // GET /api/events/month/:year/:month
  // ==========================================
  describe('GET /api/events/month/:year/:month', () => {
    it('debería obtener eventos del mes', async () => {
      const { user } = await createAdminUser();
      const now = new Date();
      const eventDate = new Date(now.getFullYear(), now.getMonth(), 15);
      const endDate = new Date(eventDate);
      endDate.setHours(endDate.getHours() + 2);

      await Event.create(validEvent(user._id, {
        title: 'Evento del mes',
        startDate: eventDate,
        endDate: endDate,
      }));

      const year = now.getFullYear();
      const month = now.getMonth() + 1;

      const res = await request(app).get(`/api/events/month/${year}/${month}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBeGreaterThanOrEqual(1);
    });

    it('debería excluir eventos privados', async () => {
      const { user } = await createAdminUser();
      const fechas = { startDate: '2026-05-15T13:00:00.000Z', endDate: '2026-05-15T15:00:00.000Z' };
      await Event.create(validEvent(user._id, { title: 'Público', ...fechas }));
      await Event.create(privateEvent(user._id, { title: 'Privado', ...fechas }));

      const res = await request(app).get('/api/events/month/2026/5');

      expect(res.status).toBe(200);
      expect(res.body.data.map(e => e.title)).toEqual(['Público']);
    });

    it('debería cortar el mes con la hora de Colombia', async () => {
      const { user } = await createAdminUser();
      const events = {
        'Abril 30, 11:30 p. m.': '2026-05-01T04:30:00.000Z',
        'Mayo 1, 12:00 a. m.': '2026-05-01T05:00:00.000Z',
        'Mayo 31, 11:30 p. m.': '2026-06-01T04:30:00.000Z',
        'Junio 1, 12:00 a. m.': '2026-06-01T05:00:00.000Z',
      };
      for (const [title, date] of Object.entries(events)) {
        await Event.create(validEvent(user._id, { title, startDate: date, endDate: date }));
      }

      const res = await request(app).get('/api/events/month/2026/5');

      expect(res.body.data.map(e => e.title)).toEqual(['Mayo 1, 12:00 a. m.', 'Mayo 31, 11:30 p. m.']);
    });

    it('debería incluir el 31 de diciembre por la noche', async () => {
      const { user } = await createAdminUser();
      const date = '2027-01-01T03:00:00.000Z'; // 31 de diciembre, 10:00 p. m. en Colombia
      await Event.create(validEvent(user._id, { startDate: date, endDate: date }));

      const dic = await request(app).get('/api/events/month/2026/12');
      const ene = await request(app).get('/api/events/month/2027/1');

      expect(dic.body.count).toBe(1);
      expect(ene.body.count).toBe(0);
    });
  });
});
