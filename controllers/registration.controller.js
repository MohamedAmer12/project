const mongoose = require('mongoose');
const Registration = require('../models/Registration');
const Event = require('../models/Event');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

exports.registerForEvent = asyncHandler(async (req, res, next) => {
  const { eventId } = req.body;
  const userId = req.user.id;

  const event = await Event.findById(eventId);
  if (!event) return next(new AppError('Event not found', 404));

  if (event.registeredCount >= event.capacity) {
    return next(new AppError('Event is full to capacity', 400));
  }

  const existing = await Registration.findOne({ user: userId, event: eventId });
  if (existing) return next(new AppError('User already registered for this event', 400));

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const registration = await Registration.create([{ user: userId, event: eventId }], { session });
    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: 1 } }, { session });
    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ status: 'success', data: registration[0] });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
});

exports.getMyRegistrations = asyncHandler(async (req, res) => {
  const registrations = await Registration.find({ user: req.user.id }).populate({
    path: 'event',
    populate: { path: 'category' },
  });
  res.status(200).json({ status: 'success', results: registrations.length, data: registrations });
});

exports.cancelRegistration = asyncHandler(async (req, res, next) => {
  const registration = await Registration.findById(req.params.id);
  if (!registration) return next(new AppError('Registration record not found', 404));

  if (registration.user.toString() !== req.user.id) {
    return next(new AppError('Unauthorized to cancel this registration', 403));
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    await Registration.findByIdAndDelete(req.params.id, { session });
    await Event.findByIdAndUpdate(registration.event, { $inc: { registeredCount: -1 } }, { session });
    await session.commitTransaction();
    session.endSession();

    res.status(204).json({ status: 'success', data: null });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
});