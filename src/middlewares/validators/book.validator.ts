import Joi from 'joi';

const currentYear = new Date().getFullYear();

const bookBaseSchema = {
  title: Joi.string().trim().min(1).max(200),
  author: Joi.string().trim().min(1).max(150),
  isbn: Joi.string()
    .trim()
    .pattern(/^(?:97[89]-?)?\d{1,5}-?\d{1,7}-?\d{1,7}-?[\dX]$/)
    .messages({ 'string.pattern.base': 'isbn must be a valid ISBN-10 or ISBN-13' }),
  genre: Joi.string().trim().min(1).max(100),
  publisher: Joi.string().trim().min(1).max(150),
  publicationYear: Joi.number().integer().min(1000).max(currentYear),
  description: Joi.string().trim().min(1).max(2000),
};

export const createBookSchema = Joi.object({
  ...bookBaseSchema,
  title: bookBaseSchema.title.required(),
  author: bookBaseSchema.author.required(),
  isbn: bookBaseSchema.isbn.required(),
  genre: bookBaseSchema.genre.required(),
  publisher: bookBaseSchema.publisher.required(),
  publicationYear: bookBaseSchema.publicationYear.required(),
  description: bookBaseSchema.description.required(),
});

export const updateBookSchema = Joi.object({
  ...bookBaseSchema,
}).min(1).messages({ 'object.min': 'At least one field must be provided for update' });

export const bookSearchSchema = Joi.object({
  title: Joi.string().trim().max(200),
  author: Joi.string().trim().max(150),
  isbn: Joi.string().trim().max(20),
  genre: Joi.string().trim().max(100),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});
