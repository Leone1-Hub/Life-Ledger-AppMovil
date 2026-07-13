const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseUtils');
const eventService = require('../services/eventService');

const list = asyncHandler(async (req, res) => {
  const result = await eventService.list(req.user.id, req.query);
  sendSuccess(res, 200, result);
});

const getOne = asyncHandler(async (req, res) => {
  const event = await eventService.getById(req.user.id, req.params.id);
  sendSuccess(res, 200, { event });
});

const create = asyncHandler(async (req, res) => {
  const event = await eventService.create(req.user.id, req.body);
  sendSuccess(res, 201, { event }, 'Event created');
});

const update = asyncHandler(async (req, res) => {
  const event = await eventService.update(req.user.id, req.params.id, req.body);
  sendSuccess(res, 200, { event }, 'Event updated');
});

const remove = asyncHandler(async (req, res) => {
  const result = await eventService.remove(req.user.id, req.params.id);
  // Return the notificationId so the app can cancel the local notification.
  sendSuccess(res, 200, result, 'Event deleted');
});

module.exports = { list, getOne, create, update, remove };
