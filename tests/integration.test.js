const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const app = require('../app');
const Event = require('../models/Event');
const Category = require('../models/Category');
const User = require('../models/User');

describe('Integration Tests: Event Endpoints', () => {
  let adminToken;
  let attendeeToken;
  let testCategory;
  let adminUser;

  beforeAll(async () => {
    // Connect to in-memory or test database
    const mongoUri = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/eventpulse_test';
    await mongoose.connect(mongoUri);

    // Seed test category
    testCategory = await Category.create({
      name: 'Tech & Innovation',
      description: 'Technology conferences',
    });

    // Seed test admin user & generate JWT
    adminUser = await User.create({
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin',
    });

    adminToken = jwt.sign(
      { id: adminUser._id, role: adminUser.role },
      process.env.JWT_SECRET || 'secret123'
    );

    // Seed test attendee & generate JWT
    const attendeeUser = await User.create({
      name: 'Test Attendee',
      email: 'attendee@test.com',
      password: 'password123',
      role: 'attendee',
    });

    attendeeToken = jwt.sign(
      { id: attendeeUser._id, role: attendeeUser.role },
      process.env.JWT_SECRET || 'secret123'
    );
  });

  afterEach(async () => {
    await Event.deleteMany({});
  });

  afterAll(async () => {
    await Category.deleteMany({});
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  // -------------------------------------------------------------------
  // 1. POST /api/events (Create Event)
  // -------------------------------------------------------------------
  describe('POST /api/events', () => {
    it('should create an event when requested by an Admin', async () => {
      const eventPayload = {
        name: 'Node.js Summit 2026',
        description: 'Backend architecture deep dive',
        city: 'Cairo',
        date: '2026-10-15T10:00:00.000Z',
        capacity: 150,
        category: testCategory._id.toString(),
      };

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(eventPayload);

      expect(res.statusCode).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.name).toBe(eventPayload.name);
      expect(res.body.data.capacity).toBe(150);
    });

    it('should reject creation (403) when requested by a non-Admin attendee', async () => {
      const eventPayload = {
        name: 'Unauthorized Event',
        description: 'Testing permissions',
        city: 'Alexandria',
        date: '2026-11-01T10:00:00.000Z',
        capacity: 50,
        category: testCategory._id.toString(),
      };

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${attendeeToken}`)
        .send(eventPayload);

      expect(res.statusCode).toBe(403);
      expect(res.body.status).toBe('fail');
    });

    it('should return 422 for validation errors when fields are missing', async () => {
      const invalidPayload = {
        name: 'Incomplete Event',
        // Missing city, date, category, capacity
      };

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(invalidPayload);

      expect(res.statusCode).toBe(422);
      expect(res.body.errors).toBeDefined();
    });
  });

  // -------------------------------------------------------------------
  // 2. GET /api/events (List & Filter Events)
  // -------------------------------------------------------------------
  describe('GET /api/events', () => {
    beforeEach(async () => {
      await Event.create([
        {
          name: 'React Developer Meetup',
          description: 'Frontend discussions',
          city: 'Cairo',
          date: new Date('2026-09-01'),
          capacity: 100,
          registeredCount: 40,
          category: testCategory._id,
        },
        {
          name: 'Cybersecurity Workshop',
          description: 'Network security best practices',
          city: 'Giza',
          date: new Date('2026-09-10'),
          capacity: 50,
          registeredCount: 50,
          category: testCategory._id,
        },
      ]);
    });

    it('should retrieve all events with default pagination metadata', async () => {
      const res = await request(app).get('/api/events');

      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data.length).toBe(2);
      expect(res.body.pagination).toBeDefined();
      expect(res.body.pagination.total).toBe(2);
    });

    it('should filter events by city correctly', async () => {
      const res = await request(app).get('/api/events?city=Cairo');

      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].name).toBe('React Developer Meetup');
    });

    it('should sort events by popularity (registeredCount desc)', async () => {
      const res = await request(app).get('/api/events?sort=popularity');

      expect(res.statusCode).toBe(200);
      expect(res.body.data[0].name).toBe('Cybersecurity Workshop');
      expect(res.body.data[1].name).toBe('React Developer Meetup');
    });
  });
});