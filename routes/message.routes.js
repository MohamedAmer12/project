const express = require('express');
const { getEventMessages } = require('../controllers/message.controller');
const { requireAuth } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/:eventId', requireAuth, getEventMessages);

module.exports = router;