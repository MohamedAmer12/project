const express = require('express');
const { body } = require('express-validator');
const { createEvent, getAllEvents, getEventById, updateEvent, deleteEvent } = require('../controllers/event.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');
const validateRequest = require('../middleware/validate.middleware');

const router = express.Router();

const eventValidations = [
  body('name').notEmpty().withMessage('Event name is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('city').notEmpty().withMessage('City is required'),
  body('date').isISO8601().withMessage('Valid ISO date is required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  body('category').isMongoId().withMessage('Valid Category ObjectId is required'),
  validateRequest,
];

router.route('/')
  .get(getAllEvents)
  .post(requireAuth, requireRole('admin'), eventValidations, createEvent);

router.route('/:id')
  .get(getEventById)
  .patch(requireAuth, requireRole('admin'), eventValidations, updateEvent)
  .delete(requireAuth, requireRole('admin'), deleteEvent);

module.exports = router;