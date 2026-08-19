const express = require('express');
const { body } = require('express-validator');
const { registerForEvent, getMyRegistrations, cancelRegistration } = require('../controllers/registration.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const validateRequest = require('../middleware/validate.middleware');

const router = express.Router();

router.use(requireAuth);

router.route('/')
  .get(getMyRegistrations)
  .post([body('eventId').isMongoId().withMessage('Valid Event ObjectId required'), validateRequest], registerForEvent);

router.delete('/:id', cancelRegistration);

module.exports = router;