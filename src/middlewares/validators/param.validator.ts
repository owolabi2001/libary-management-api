import Joi from 'joi';

const mongoIdField = (label: string) =>
  Joi.string()
    .trim()
    .pattern(/^[a-f\d]{24}$/i)
    .required()
    .messages({
      'string.pattern.base': `${label} must be a valid MongoDB ObjectId`,
      'any.required': `${label} is required`,
    });

export const idParamSchema = Joi.object({
  id: mongoIdField('id'),
});

export const bookIdParamSchema = Joi.object({
  bookId: mongoIdField('bookId'),
});

export const recordIdParamSchema = Joi.object({
  recordId: mongoIdField('recordId'),
});

export const userIdParamSchema = Joi.object({
  userId: mongoIdField('userId'),
});
