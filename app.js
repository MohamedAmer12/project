const express = require('express');
const setupSwagger = require('./config/swagger');
const errorHandler = require('./middleware/error.middleware');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const eventRoutes = require('./routes/event.routes');
const registrationRoutes = require('./routes/registration.routes');
const messageRoutes = require('./routes/message.routes');

const app = express();

app.use(express.json());

// Routes
app.use(healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/messages', messageRoutes);

// Swagger Documentation UI
setupSwagger(app);

// Global Error Handler
app.use(errorHandler);

module.exports = app;