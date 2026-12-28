import express from 'express';
import {
    getAllEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    getUpcomingEvents,
    getEventsByCategory,
    getEventsByMonth,
} from '../controllers/eventController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';
import {
    validateObjectId,
    validateCreateEvent,
    validateUpdateEvent,
    validateEventCategory,
    validateEventMonth,
    validateEventQuery,
} from '../middleware/validate.js';

const router = express.Router();

// Rutas públicas con autenticación opcional
router.get('/', validateEventQuery, optionalAuth, getAllEvents);
router.get('/upcoming', getUpcomingEvents);
router.get('/category/:category', validateEventCategory, getEventsByCategory);
router.get('/month/:year/:month', validateEventMonth, getEventsByMonth);
router.get('/:id', validateObjectId, optionalAuth, getEventById);

// Rutas privadas (requieren autenticación)
router.post('/', protect, authorize('admin'), validateCreateEvent, createEvent);
router.put('/:id', protect, authorize('admin'), validateUpdateEvent, updateEvent);
router.delete('/:id', protect, authorize('admin'), validateObjectId, deleteEvent);

export default router;
