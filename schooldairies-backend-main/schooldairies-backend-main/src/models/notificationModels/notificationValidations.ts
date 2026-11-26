import Joi from "joi";

export const registerTokenValidation = Joi.object({
  token: Joi.string().required(),
  deviceType: Joi.string().optional(),
});

export const sendNotificationValidation = Joi.object({
  title: Joi.string().required(),
  body: Joi.string().required(),
  token: Joi.string().optional(),
  userId: Joi.string().optional(),
  topic: Joi.string().optional(),
  data: Joi.object().optional(),
});

export const broadcastValidation = Joi.object({
  title: Joi.string().required(),
  body: Joi.string().required(),
  roles: Joi.array().items(Joi.string()).required(),
  channels: Joi.array().items(Joi.string()).required(),
});
