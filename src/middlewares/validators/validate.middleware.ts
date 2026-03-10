import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { sendError } from '../response.helper';

type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Factory that returns an Express middleware validating the specified
 * part of the request against the provided Joi schema.
 */
export const validate =
  (schema: Joi.ObjectSchema, target: ValidationTarget = 'body') =>
  (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req[target], {
      abortEarly: false,   // collect all errors, not just the first
      stripUnknown: true,  // remove fields not in schema
      convert: true,       // coerce types (e.g. "10" -> 10)
    });

    if (error) {
      const messages = error.details.map((d) => d.message.replace(/['"]/g, ''));
      sendError(res, messages.join('; '), 400);
      return;
    }

    // Replace with cleaned/coerced value
    req[target] = value;
    next();
  };
