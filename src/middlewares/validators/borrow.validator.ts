import Joi from 'joi';

export const borrowBookSchema = Joi.object({
  userId: Joi.string()
    .trim()
    .pattern(/^[a-f\d]{24}$/i)
    .required()
    .messages({
      'string.pattern.base': 'userId must be a valid MongoDB ObjectId',
      'any.required': 'userId is required',
    }),
  borrowDays: Joi.number()
    .integer()
    .min(1)
    .max(90)
    .required()
    .messages({
      'number.min': 'borrowDays must be at least 1',
      'number.max': 'borrowDays cannot exceed 90 days',
      'any.required': 'borrowDays is required',
    }),
});
