import { describe, it, expect } from '@jest/globals';
import { classify, FIXED_AT } from '../../utils/listShiftedEvents.js';

const antes = new Date('2026-10-01T15:00:00Z');
const despues = new Date(FIXED_AT.getTime() + 60000);

const evento = (start, end, extra = {}) => ({
  startDate: new Date(start),
  endDate: new Date(end),
  isAllDay: false,
  createdAt: antes,
  updatedAt: antes,
  ...extra,
});

describe('classify: eventos con la hora corrida', () => {
  it.each([
    ['las 8:00 a. m. guardadas como UTC', evento('2026-11-10T08:00Z', '2026-11-10T10:00Z'), 'corrido'],
    ['todo el día guardado como UTC', evento('2026-11-10T00:00Z', '2026-11-10T23:59Z', { isAllDay: true }), 'corrido'],
    ['todo el día corrido, aunque se editara después', evento('2026-11-10T00:00Z', '2026-11-10T23:59Z', { isAllDay: true, updatedAt: despues }), 'corrido'],
    ['sin horas, guardado como UTC', evento('2026-11-10T00:00Z', '2026-11-10T23:59Z'), 'corrido'],
    ['las 2:00 p. m. guardadas como UTC, que se ven a las 9:00 a. m.', evento('2026-11-10T14:00Z', '2026-11-10T16:00Z'), 'revisar'],
    ['editado después del arreglo', evento('2026-11-10T08:00Z', '2026-11-10T10:00Z', { updatedAt: despues }), 'revisar'],
    ['sin fecha de creación', evento('2026-11-10T14:00Z', '2026-11-10T16:00Z', { createdAt: undefined }), 'revisar'],
    ['todo el día en hora de Colombia', evento('2026-11-10T05:00Z', '2026-11-11T04:59Z', { isAllDay: true }), 'bien'],
    ['las 7:00 p. m. de Colombia', evento('2026-11-11T00:00Z', '2026-11-11T02:00Z'), 'bien'],
    ['creado después del arreglo', evento('2026-11-10T08:00Z', '2026-11-10T10:00Z', { createdAt: despues, updatedAt: despues }), 'bien'],
  ])('%s', (_, event, esperado) => {
    expect(classify(event)).toBe(esperado);
  });
});
