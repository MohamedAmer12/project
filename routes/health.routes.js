const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

router.get('/health', (req, res) => {
  const isHealthy = mongoose.connection.readyState === 1;
  const response = {
    status: isHealthy ? 'UP' : 'DOWN',
    timestamp: new Date().toISOString(),
    database: isHealthy ? 'Connected' : 'Disconnected',
  };
  res.status(isHealthy ? 200 : 503).json(response);
});

module.exports = router;