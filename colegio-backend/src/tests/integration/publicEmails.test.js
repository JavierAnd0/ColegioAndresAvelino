import { describe, it, expect, beforeAll, afterAll, afterEach } from '@jest/globals';
import request from 'supertest';
import app from '../../app.js';
import Event from '../../models/event.js';
import BlogPost from '../../models/blogpost.js';
import { setupDB, clearDB, closeDB } from '../setup.js';
import { createAdminUser } from '../helpers/auth.js';
import { validEvent, validBlogPost } from '../helpers/fixtures.js';

process.env.JWT_SECRET = 'test-jwt-secret-for-testing-only';
process.env.NODE_ENV = 'test';

// El correo de un administrador es también su usuario para entrar al panel
describe('Las rutas públicas no muestran el correo de los administradores', () => {
  beforeAll(setupDB);
  afterEach(clearDB);
  afterAll(closeDB);

  const enUnaHora = new Date(Date.now() + 3600000);
  const mesEnColombia = new Date(enUnaHora.getTime() - 5 * 3600000);

  const rutas = {
    'la lista de eventos': () => '/api/events',
    'un evento': ({ event }) => `/api/events/${event._id}`,
    'los eventos próximos': () => '/api/events/upcoming',
    'los eventos por categoría': ({ event }) => `/api/events/category/${event.category}`,
    'los eventos del mes': () => `/api/events/month/${mesEnColombia.getUTCFullYear()}/${mesEnColombia.getUTCMonth() + 1}`,
    'la lista del blog': () => '/api/blog',
    'una entrada del blog': ({ post }) => `/api/blog/${post._id}`,
    'las entradas destacadas': () => '/api/blog/featured',
    'las entradas recientes': () => '/api/blog/recent',
    'el blog por categoría': ({ post }) => `/api/blog/category/${post.category}`,
    'el blog por etiqueta': () => '/api/blog/tag/prueba',
  };

  it.each(Object.keys(rutas))('en %s', async (nombre) => {
    const { user } = await createAdminUser();
    const event = await Event.create(validEvent(user._id, {
      startDate: enUnaHora,
      endDate: new Date(enUnaHora.getTime() + 3600000),
    }));
    const post = await BlogPost.create(validBlogPost(user._id, { isFeatured: true }));

    const res = await request(app).get(rutas[nombre]({ event, post }));
    const primero = [res.body.data].flat()[0];
    const persona = primero.createdBy ?? primero.author;

    expect(res.status).toBe(200);
    expect(persona.name).toBe(user.name);
    expect(res.text).not.toContain(user.email);
  });
});
