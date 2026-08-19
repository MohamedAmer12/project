const Event = require('../models/Event');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

exports.createEvent = asyncHandler(async (req, res) => {
  const event = await Event.create(req.body);
  await event.populate('category');
  res.status(201).json({ status: 'success', data: event });
});

exports.getAllEvents = asyncHandler(async (req, res) => {
  const { category, city, startDate, endDate, search, sort, page = 1, limit = 10 } = req.query;
  const filter = {};

  if (category) filter.category = category;
  if (city) filter.city = city;
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }
  if (search) {
    filter.$text = { $search: search };
  }

  let query = Event.find(filter).populate('category');

  if (sort === 'popularity') query = query.sort({ registeredCount: -1 });
  else query = query.sort({ date: 1 });

  const skip = (Number(page) - 1) * Number(limit);
  query = query.skip(skip).limit(Number(limit));

  const [events, total] = await Promise.all([query, Event.countDocuments(filter)]);

  res.status(200).json({
    status: 'success',
    results: events.length,
    pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    data: events,
  });
});

exports.getEventById = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.id).populate('category');
  if (!event) return next(new AppError('Event not found', 404));
  res.status(200).json({ status: 'success', data: event });
});

exports.updateEvent = asyncHandler(async (req, res, next) => {
  const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('category');
  if (!event) return next(new AppError('Event not found', 404));
  res.status(200).json({ status: 'success', data: event });
});

exports.deleteEvent = asyncHandler(async (req, res, next) => {
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) return next(new AppError('Event not found', 404));
  res.status(204).json({ status: 'success', data: null });
});